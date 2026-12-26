/** Basic Networking, second half: through the world and back, and what to do if nothing works. */
import { lanes, timeline } from './draw.ts';
import { careful, flow, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, value, type Maker } from './types.ts';

const PORTS = [['HTTPS', 443], ['HTTP', 80], ['SSH', 22], ['DNS', 53], ['MySQL', 3306], ['PostgreSQL', 5432], ['Remote Desktop', 3389], ['FTP', 21]] as const;
const port: Maker = (r) => {
  const [name, n] = one(r, PORTS);
  return value(`Which port does ${name} normally use?`, n, `${name}: ${n}. You will know the most important ten by heart, whether you want to or not.`);
};
const ROUTES = [['0.0.0.0/0', 'Internet'], ['10.0.0.0/8', 'Head office'], ['10.5.0.0/16', 'Cebu'], ['10.5.20.0/24', 'Cebu, lab']] as const;
const route: Maker = (r) => {
  const [a, to] = one(r, [[`10.5.20.${int(r, 2, 250)}`, 3], [`10.5.${int(r, 30, 200)}.7`, 2], [`10.${int(r, 6, 99)}.1.9`, 1], [`8.8.${int(r, 1, 9)}.8`, 0]] as const);
  return pick(`Where does the router send a packet for \`${a}\`?`, [ROUTES[to]![1], ...ROUTES.map((x) => x[1]).filter((x) => x !== ROUTES[to]![1])], `Several lines can fit. The **longest** prefix wins: ${ROUTES[to]![0]}.`, table(['Network', 'To'], ...ROUTES.map(([n, t]) => [`\`${n}\``, t])));
};
const shorten: Maker = (r) => {
  const h = () => one(r, ['a1', 'b7', '1f', 'c0', '42', '9e']);
  const [a, b] = [h(), h()];
  const [long, short, why] = one(r, [
    [`2001:0db8:0000:0000:0000:0000:0000:00${a}`, `2001:db8::${a}`, 'The one long row of zeros becomes `::`'],
    [`fe80:0000:0000:0000:0000:00${b}:0000:00${a}`, `fe80::${b}:0:${a}`, 'Only **one** group of zeros may become `::`, the longest one'],
    [`2001:0db8:00${a}:0000:0000:0000:0000:0001`, `2001:db8:${a}::1`, 'Leave out the zeros at the front of each block, then the long row becomes `::`'],
  ] as const);
  return value(`Write as short as possible: \`${long}\``, short, `${why}. So \`${short}\`.`);
};

export const NE1B = [
  lesson(
    'IPv6: enough for everybody',
    'read and shorten an IPv6 address, and say why we still have both',
    [
      note(
        'They are used up',
        'There are 4.3 billion IPv4 addresses, and since 2011 the big heap has been empty. NAT has helped, but it is a crutch: your phone at home cannot be reached from outside, and providers put thousands of customers behind **one** address.',
        '**IPv6** has 128 bits instead of 32. That is not four times as many, but 340 sextillion **trillion**. Enough for every grain of sand to get a few billion.',
        raw('txt', `2001:0db8:0000:0000:0000:ff00:0042:8329
  8 blocks, 4 hex digits each`),
      ),
      note(
        'Shorten it',
        steps('In each block, zeros **at the front** may go: `0042` becomes `42`, `0000` becomes `0`', '**One** row of zero blocks becomes `::`. Only one, otherwise nobody would know how many belong where'),
        raw('txt', `2001:0db8:0000:0000:0000:ff00:0042:8329
2001:db8:0:0:0:ff00:42:8329
2001:db8::ff00:42:8329`),
      ),
      value('Write as short as possible: `2001:0db8:0000:0000:0000:0000:0000:0001`', '2001:db8::1', 'Six blocks of zeros become ::'),
      pick('Which one is not allowed?', ['2001::db8::1', '2001:db8::1', '::1', 'fe80::1'], 'Twice :: is ambiguous.'),
      note(
        'What is new',
        table(['', 'IPv4', 'IPv6'], ['Length', '32 bits', '128 bits'], ['A normal network', '/24, 254 devices', '**/64**, always'], ['Broadcast', 'yes', 'no. Instead multicast: only to those who care'], ['Find the MAC', 'ARP', 'neighbor discovery'], ['Getting an address', 'DHCP', 'by itself (SLAAC), or DHCPv6'], ['NAT', 'nearly always', 'not necessary']),
        'You no longer have to calculate how many devices fit. In a /64 there is room for 18 quintillion. The art of subnetting becomes simple: count networks, not devices.',
      ),
      match('What kind of address is it?', { '::1': 'myself, like 127.0.0.1', 'fe80::…': 'only valid in this network (link-local)', '2001:…': 'public, reachable in the whole world', 'ff02::1': 'multicast to all in this network' }, 'Every device has an fe80 address, always, even without a router. So do not be surprised if you see it in `ipconfig`.'),
      note(
        'Why do we not simply switch over?',
        'Because the two do not understand each other. A device that only has IPv6 cannot reach a server that only has IPv4. So most have **both**, side by side: dual stack. The phone tries IPv6 first.',
        'About half of the people who visit Google come over IPv6 now. Your mobile provider has probably been using it for a long time. You just have not noticed it, and that is exactly how it should be.',
        careful('Without NAT, your devices are really reachable from outside. That is why the firewall in the router has to block everything that nobody has asked for. Mostly it does. Look it up.'),
      ),
      sort('IPv4 or IPv6?', { IPv4: ['192.168.0.1', '255.255.255.0', 'ARP'], IPv6: ['fe80::a1', 'SLAAC', '/64 for every network'] }, 'Colons or dots, that is the quickest sign.'),
      pick('A website works on the phone with mobile data, but not at home. Your friend says: “Their server only has an IPv6 address.” What could be the reason?', ['Your router or provider at home does not do IPv6', 'The phone is faster', 'IPv6 only works with radio', 'The server hates you'], 'So as an operator: always offer both, as long as this is the case.'),
      order('From long to short.', ['fe80:0000:0000:0000:0000:0000:0000:00a1', 'fe80:0:0:0:0:0:0:a1', 'fe80::a1'], 'First the zeros at the front of each block, then the one long row.'),
    ],
    ['128 bits, eight blocks of four hex digits.', 'Zeros at the front go, one row of zero blocks becomes ::.', 'A normal network is always /64.', 'No broadcast, no ARP, no NAT needed.', 'fe80 is only valid in the own network, ::1 is myself.'],
    [shorten, shorten, pick('How many bits does an IPv6 address have?', ['128', '32', '64', '48'], '48 is a MAC address, 32 is IPv4.'), pick('How often may :: appear in an address?', ['Once', 'Twice', 'As often as you like', 'Never'], 'Otherwise it would not be clear how many zeros belong where.')],
  ),

  lesson(
    'The router',
    'read a routing table, and follow a packet through the world',
    [
      note(
        'Border control',
        'A switch connects devices **in** a network. A router connects **networks**. For that it has a leg in each one, with an address of its own.',
        graph([['a', 'Lab---10.0.10.0/24', 0, 0, 'blue'], ['b', 'Office---10.0.20.0/24', 1, 0, 'blue'], ['r', 'Router---10.0.10.1\n10.0.20.1\n203.0.113.7', 0.5, 1, 'gold'], ['i', 'Internet', 0.5, 2, 'round']], [['a', 'r', '', 'both'], ['b', 'r', '', 'both'], ['r', 'i', '', 'both']]),
        'If a PC wants to send something, it asks itself only **one** question: is the target in my network?',
        list('**Yes**: ARP, and directly there', '**No**: to the router. The rest is his problem'),
      ),
      pick('PC 10.0.10.5/24 sends something to 10.0.20.9. Whose MAC address is in the frame that leaves the PC?', ['That of the router', 'That of 10.0.20.9', 'Its own, twice', 'FF:FF:FF:FF:FF:FF'], 'The IP address of the target is in the packet, but the frame only goes to the next stop.'),
      note(
        'The table of the router',
        table(['Network', 'Where to'], ['`10.0.10.0/24`', 'port 1, directly'], ['`10.0.20.0/24`', 'port 2, directly'], ['`10.0.0.0/16`', '10.0.10.254, another router'], ['`0.0.0.0/0`', '203.0.113.1, the provider']),
        'For each packet it goes through all lines that fit, and takes the one with the **longest prefix**, so the most precise one. A packet for 10.0.20.9 fits line 2, 3 and 4. Line 2 wins with /24.',
        key('The longest prefix wins. 0.0.0.0/0 always fits, and always loses, if there is anything better.'),
        'The last line is the **default route**: “everything that I do not know: there.” Your PC also has such a table, with mostly just that one.',
      ),
      note(
        'Hand to hand',
        'No router knows the whole way. Each one only knows the **next stop**. Like asking for directions in the province: “Go to the church, and ask there again.”',
        'With `tracert` (Windows) or `traceroute` (Linux) you see the stops:',
        raw('txt', `1    1 ms   192.168.1.1
2    9 ms   100.72.0.1
3   11 ms   210.213.130.5
4   14 ms   72.14.196.20
5   38 ms   8.8.8.8`),
        'Five stops, four routers. The first one is yours, then come those of your provider.',
        'So that a packet does not wander in circles forever, it has a counter, the **TTL**. Each router takes one away. At 0 it is thrown away, and the sender gets a message. traceroute uses exactly that: it sends packets with TTL 1, 2, 3 …, and looks who complains.',
      ),
      value('A packet starts with TTL 64 and arrives with 52. Through how many routers has it gone?', 12, '64 − 52. You see it with ping, there it says ttl=52.'),
      order('A packet from your laptop to a server abroad.', ['The laptop sees: not my network, so to the router', 'The router exchanges the private address for the public one', 'Several routers of the provider and other companies pass it on', 'The last router asks with ARP for the server', 'The server gets the packet'], 'The answer possibly takes a completely different way back.'),
      note(
        'NAT, a little closer',
        'Ana and Ben both open a page. Outside there is only one address: 203.0.113.7. How does the router know to whom the answer belongs? It remembers **ports**:',
        table(['Inside', 'Outside'], ['192.168.1.10 : 51000', '203.0.113.7 : 40001'], ['192.168.1.11 : 51000', '203.0.113.7 : 40002']),
        'If something comes in for 40002, it goes to Ben. If something comes in for which there is no line, it is thrown away. So NAT protects a bit, by accident. If you want to run a server at home, you have to enter a line yourself: **port forwarding**.',
      ),
      sort('Switch or router?', { Switch: ['Connects 24 PCs in one room', 'Works with MAC addresses'], Router: ['Connects the lab with the office', 'Has a default route', 'Reduces the TTL'] }, 'The box from your provider is both in one: router, switch, access point, and mostly DHCP and firewall as well.'),
      match('What is it for?', { 'Default route': 'for everything that is not in the table', TTL: 'so that nothing wanders in circles forever', NAT: 'many private addresses behind a public one', traceroute: 'shows the stops on the way' }, 'If a page is slow, traceroute shows you where the time gets lost: at home, at the provider, or on the bottom of the sea.'),
    ],
    ['A router connects networks, a switch connects devices.', 'Target not in my network: to the gateway.', 'The longest prefix wins.', 'Each router only knows the next stop. TTL counts down.', 'NAT remembers with ports to whom the answer belongs.'],
    [route, route, pick('What does 0.0.0.0/0 in a routing table mean?', ['Everything for which there is no better line', 'Nobody', 'The router itself', 'An error'], 'The default route.'), pick('What does each router do with the TTL?', ['It takes one away', 'It doubles it', 'It ignores it', 'It sets it to 64'], 'At zero the packet is thrown away.')],
  ),

  lesson(
    'TCP, UDP and ports',
    'explain the handshake, and choose between reliable and fast',
    [
      note(
        'Which program?',
        'The packet has arrived at the right computer. But there are a browser, a chat, a game and a mail program running. Who is it for? For that there are **ports**: numbers from 0 to 65,535. The IP address is the building, the port is the room.',
        table(['Port', 'Who'], ['22', 'SSH, remote control of servers'], ['25, 587', 'sending mail'], ['53', 'DNS'], ['80, **443**', 'HTTP, **HTTPS**'], ['3306, 5432', 'MySQL, PostgreSQL'], ['3389', 'Remote Desktop']),
        'Servers wait on fixed ports. Your browser takes any free one from above 49,152. So a connection has four numbers: IP and port on both sides.',
      ),
      match('Which port?', { 'A normal website today': '443', 'Logging in on a Linux server': '22', 'Asking for a name': '53', 'A PostgreSQL database': '5432' }, 'And if 3306 is reachable from the whole internet, somebody will get a call at night.'),
      note(
        'TCP: registered mail',
        'IP only throws packets into the net. Some get lost, some overtake each other. **TCP** makes something reliable out of it. First both greet each other, in three steps:',
        raw('txt', `You              Server
 |-- SYN ------->|  "Can you hear me?"
 |<-- SYN, ACK --|  "Yes. And you me?"
 |-- ACK ------->|  "Yes. Let's go"`),
        'This is the **three-way handshake**. After that:',
        list('Each piece gets a **number**, so that the order is right in the end', 'The other side **confirms** what has arrived', 'What is not confirmed is sent **again**', 'If the line is full, TCP gets slower by itself. Otherwise the internet would have collapsed in 1986. It actually did, and then this was invented'),
      ),
      order('The beginning of a TCP connection.', ['SYN', 'SYN, ACK', 'ACK', 'First data'], 'One round trip before the first letter of the page arrives. With encryption another one.'),
      value('A server is 150 ms away (there and back). The handshake takes one round trip, the encryption another one, the question and the answer a third one. After how many ms do you see the first thing?', 450, 'That is why one puts servers close to the people, and why HTTP/3 packs the first two into one.'),
      note(
        'UDP: calling out of the window',
        '**UDP** has no greeting, no confirmation, no order. Send it, and hope. Why would somebody want that? Because sometimes **late is worse than lost**.',
        'In a video call, a piece of sound from two seconds ago is garbage. Better a short crackle than waiting for it. In a game you want to know where the other one is **now**.',
        table(['', 'TCP', 'UDP'], ['Reliable', 'yes', 'no'], ['In order', 'yes', 'no'], ['Handshake', 'yes', 'no'], ['Header', '20 bytes', '8 bytes'], ['For', 'pages, mails, files', 'calls, games, DNS, live streams']),
      ),
      sort('TCP or UDP?', { TCP: ['A PDF', 'An online payment', 'Loading a web page'], UDP: ['A voice call', 'The position of a player, 60 times a second', 'A short DNS question'] }, 'Question: what is worse, if something is missing or if it is late?'),
      note(
        'What “connection refused” tells you',
        'Three different answers when you knock at a port, and each one says something else:',
        table(['You see', 'Means'], ['it connects', 'a program is listening there'], ['**connection refused**, at once', 'the computer is there, but **no program** listens at this port'], ['**timeout**, after a long wait', 'a firewall swallows it, or the computer is not there at all']),
        '“Refused” is a friendly answer: start your program. With a “timeout”, look at firewall and address. Whoever knows this difference saves himself half of all evenings.',
      ),
      pick('You start your own server, and the browser says “connection refused” at localhost:3000. What is most likely?', ['The program is not running, or on another port', 'The firewall', 'The internet is down', 'Wrong DNS'], 'The computer has answered, only nobody is at home behind this door.'),
      pick('Why do two programs not get the same port?', ['Otherwise nobody would know who gets the packet', 'Because of the color', 'They do get it', 'The port would wear out'], '“Address already in use”: your old server is still running. Find it and stop it.'),
    ],
    ['IP: which computer. Port: which program.', 'SYN, SYN-ACK, ACK.', 'TCP: complete and in order. UDP: fast, without a guarantee.', '443 HTTPS, 22 SSH, 53 DNS, 80 HTTP.', 'Refused: nobody is listening. Timeout: swallowed or gone.'],
    [port, port, port, pick('What does a video call use?', ['UDP, because late is worse than lost', 'TCP, because of the order', 'FTP', 'ARP'], 'A repeated word from two seconds ago helps nobody.'), pick('“Connection refused” means:', ['The computer answers, but no program is listening at this port', 'Wrong password', 'The cable is broken', 'The name does not exist'], 'With a broken cable there would be no answer at all.')],
  ),

  lesson(
    'The three helpers',
    'explain what DHCP, DNS and HTTP do when you open a page',
    [
      note(
        'DHCP: a room, please',
        'You come into a café and switch on the Wi-Fi. Two seconds later you have an address, a mask, a gateway and a DNS server. You have typed in nothing. That was **DHCP**. Four steps, and they make the word **DORA**:',
        table(['Step', 'Who says what'], ['**D**iscover', 'you, to everybody: is there a DHCP server?'], ['**O**ffer', 'server: how about 192.168.1.57?'], ['**R**equest', 'you: yes, I will take it'], ['**A**ck', 'server: yours for 8 hours']),
        'The address is only **lent**, for the lease time. After half of it, your device asks to extend it. Important devices (server, printer) get a fixed one, best as a **reservation** in the DHCP server: “this MAC always gets .10”.',
      ),
      order('DORA.', ['Discover', 'Offer', 'Request', 'Acknowledge'], 'If nobody answers the first one, your device invents 169.254.x.x.'),
      pick('In a café with 254 addresses and a lease time of 24 hours, nobody gets into the Wi-Fi anymore from noon on. Why?', ['All addresses are lent out, also to people who left long ago', 'The Wi-Fi is tired', 'The password has expired', 'Too much coffee'], 'Lease time of one hour, and it works. In a café nobody stays for 24 hours. Mostly.'),
      note(
        'DNS: the phone book of the world',
        'Nobody remembers 142.250.66.78. So there are names. **DNS** turns them into numbers. Your device asks, and if the helper does not know it, he asks his way through from the back to the front:',
        flow(['io', 'www.school.example?'], ['do', 'Root servers: “For .example ask there”'], ['do', '.example: “For school.example ask there”'], ['do', 'school.example: “www is 203.0.113.80”'], ['io', 'Answer, and everybody on the way remembers it']),
        table(['Type', 'Says'], ['**A**', 'name to IPv4'], ['**AAAA**', 'name to IPv6'], ['**CNAME**', 'this name is only another name for that one'], ['**MX**', 'who takes the mails for this domain'], ['**TXT**', 'any text, for example proof that the domain is yours']),
        'How long an answer may be remembered is said by the **TTL**, in seconds. That is why a change of the server takes minutes or hours until everybody sees it.',
      ),
      match('Which record?', { 'www.shop.example → 203.0.113.5': 'A', 'Mails for shop.example go to Google': 'MX', 'blog.shop.example is really shop.hosting.example': 'CNAME', 'The same as A, but for IPv6': 'AAAA' }, 'When you put a website online, these four are what you type in.'),
      value('The TTL of a record is 3,600. You change the address. After how many minutes, at the latest, does everybody see the new one?', 60, '3,600 seconds. So before moving: first set the TTL to 300, wait an hour, then move.'),
      note(
        'HTTP: the conversation',
        'Now you know the address, TCP has connected, TLS has encrypted. Then your browser simply says, in text:',
        raw('txt', `GET /menu HTTP/1.1
Host: karinderya.example

HTTP/1.1 200 OK
Content-Type: text/html

<h1>Menu for today</h1>`),
        'Question, answer, done. The server forgets you at once. More about it in Web Systems.',
      ),
      note(
        'All together: 300 milliseconds',
        'You type `karinderya.example` and press Enter.',
        timeline([['DNS', [[0, 25, '', 'g']]], ['TCP', [[25, 75, '', 'a']]], ['TLS', [[75, 125, '', 'r']]], ['HTTP', [[125, 230, 'page', 'a']]], ['Draw', [[230, 300, '', 'g']]]], 300, { step: 100, left: 46, cap: 'Milliseconds. More than a third goes by before the first letter of the page' }),
        'If somebody asks you in a job interview “What happens when you type in an address?”, this is the answer they want to hear. You can now talk about it for ten minutes.',
      ),
      order('Enter! What happens?', ['DNS: name to number', 'ARP: MAC of the router', 'TCP: SYN, SYN-ACK, ACK', 'TLS: agree on a key', 'HTTP: GET /', 'The browser draws the page'], 'Is the DNS server outside? Then strictly speaking the ARP for the router comes even before the DNS question. If you say that in the interview, you have the job.'),
      sort('Who is to blame?', { DHCP: ['The PC has 169.254.12.8', 'Two devices have the same address after somebody typed one in by hand'], DNS: ['ping 8.8.8.8 works, ping google.com does not'], HTTP: ['The page says “404 Not Found”'] }, '“It is always DNS.” There are T-shirts with that. Mostly it is even true.'),
    ],
    ['DORA: discover, offer, request, acknowledge.', 'Addresses are lent, for the lease time.', 'DNS: A, AAAA, CNAME, MX, TXT.', 'The TTL decides how long an old answer lives on.', 'DNS, TCP, TLS, HTTP, drawing.'],
    [
      pick('What does DHCP give a device?', ['IP address, mask, gateway, DNS server', 'Only a name', 'A MAC address', 'A password'], 'Everything that it needs to take part.'),
      pick('ping 8.8.8.8 works, but no page opens by name. What is broken?', ['DNS', 'The cable', 'The router', 'The browser'], 'The way is there, only the phone book is missing.'),
      pick('Which DNS record points from a name to an IPv4 address?', ['A', 'MX', 'CNAME', 'TXT'], 'AAAA for IPv6.'),
    ],
  ),

  lesson(
    'Wi-Fi',
    'choose band, channel and place, and make it safe',
    [
      note(
        'One room, many voices',
        'With a cable, everybody has a street of their own. With Wi-Fi, all of them share **one** room, and only one may talk at a time. If 30 phones are in it, each one gets a thirtieth. That is the most important fact about Wi-Fi, and it is on no box.',
        table(['Band', 'Speed', 'Through walls', 'Channels without overlap'], ['**2.4 GHz**', 'slow', 'good', 'only 3: **1, 6, 11**'], ['**5 GHz**', 'fast', 'bad', 'about 20'], ['**6 GHz**', 'very fast', 'very bad', 'many, and still empty']),
        'In the 2.4 GHz band live also Bluetooth, microwave ovens, and the Wi-Fi of 14 neighbors.',
      ),
      pick('In your building there are 20 networks, all on 2.4 GHz. What helps the most?', ['Go to 5 GHz', 'Take channel 3, because nobody is there', 'A new password', 'Turn up the volume'], 'Channel 3 disturbs 1 and 6 at the same time. Neither here nor there is the worst choice.'),
      note(
        'The place decides',
        'Every wall costs something. Concrete with steel, water tanks, mirrors and metal cost a lot. The strength is measured in **dBm**, and it is negative: the closer to 0, the better.',
        lanes([['−40 dBm: right next to it', 100, 'perfect'], ['−60 dBm: next room', 70, 'good'], ['−70 dBm: two walls', 42, 'just works'], ['−80 dBm: the bathroom', 15, 'no']], { cap: 'What is left of the speed, roughly' }),
        list('Put it **high** and in the **middle**, not on the floor behind the TV', 'Not into a cupboard. Yes, it looks nicer in there', 'For several rooms: several access points **with a cable**. Repeaters halve the speed, because they have to say everything twice'),
      ),
      sort('Good or bad place for the router?', { Good: ['On the shelf in the hallway, in the middle of the house', 'On the ceiling of the classroom'], Bad: ['Next to the microwave', 'In a metal cupboard', 'In the cellar, because the line comes in there'] }, 'If the line comes in at the wrong place: a cable to an access point at the right one.'),
      note(
        'The generations',
        table(['Name', 'Year', 'What is new'], ['Wi-Fi 4', '2009', 'several antennas'], ['Wi-Fi 5', '2013', 'only 5 GHz, wide channels'], ['Wi-Fi 6 / 6E', '2019', 'good with **many** devices, 6 GHz'], ['Wi-Fi 7', '2024', 'several bands at the same time']),
        'On the box it says “up to 5,400 Mbit/s”. That is the sum of everything, in a laboratory, without walls, without neighbors. Count on a third at best.',
        'For a classroom, the 6 is the interesting one: it can serve several devices in the same moment, instead of one after the other.',
      ),
      value('An access point really manages 300 Mbit/s. 30 students download at the same time. How many Mbit/s does each one get, at best?', 10, '300 / 30. And if one sits far away with bad reception, he slows down all others, because he needs longer for each word.'),
      note(
        'Safe',
        table(['Protection', 'Verdict'], ['open', 'everybody nearby can read along whatever is not encrypted itself'], ['WEP', 'broken since 2001, in minutes'], ['WPA2', 'fine, with a **long** password'], ['**WPA3**', 'the best, take it if all devices can do it']),
        list('Password: at least 16 characters, four random words are good', 'Switch off **WPS**, the button for connecting. It has a hole', 'Guests get a **guest network**: internet yes, your printer no', 'Change the password of the **router itself**. It is on the internet: admin, admin'),
        'In companies everybody logs in with a name of their own (WPA-Enterprise). If somebody leaves, you lock one person, and do not have to change the password on 200 phones.',
      ),
      pick('A café has written the Wi-Fi password on the wall. Is it safe for online banking?', ['The connection to the bank is encrypted by HTTPS. But look at the address, and heed warnings', 'Yes, there is a password', 'No, never ever', 'Only in the morning'], 'The café network is foreign territory. HTTPS is the armored car. If the browser warns about the certificate: stop.'),
      match('What helps?', { 'Bad reception in the bedroom': 'an access point with a cable', 'Slow, although full bars': 'too many on one channel: other channel, 5 GHz', 'Visitors want to get in': 'guest network', 'It drops every few minutes at noon': 'look for the microwave' }, 'The last one is no joke. Somebody has really searched for this for three weeks.'),
      order('Wi-Fi for a school building.', ['How many people, in which rooms?', 'Walk through it and measure', 'Plan access points, with cables', 'Give neighbors different channels', 'Test it with a full class'], 'With an empty classroom, everything works. Test with 40 phones.'),
    ],
    ['Everybody shares the air. One at a time.', '2.4 GHz: far, but only channels 1, 6, 11. 5 GHz: fast, short.', 'High, in the middle, not in a cupboard.', 'WPA2 or WPA3, long password, WPS off, guest network.', 'More access points with cable instead of repeaters.'],
    [
      pick('Which channels do not overlap at 2.4 GHz?', ['1, 6, 11', '1, 2, 3', '3, 6, 9', 'All of them'], 'So at most three networks without disturbing each other.'),
      pick('Which signal is the strongest?', ['−45 dBm', '−60 dBm', '−75 dBm', '−90 dBm'], 'Closer to zero is better.'),
      pick('Why does a repeater halve the speed?', ['It has to hear and repeat everything on the same air', 'It is too far away', 'It needs half of the power', 'It does not'], 'An access point with a cable does not have this problem.'),
    ],
  ),

  lesson(
    'Nothing works',
    'find a fault from the bottom to the top, with five commands',
    [
      note(
        'From the bottom to the top',
        '“The internet is broken.” That can be everything. Beginners try things out. You go through the **layers**, from the bottom to the top, and at each step you know more.',
        table(['Question', 'How', 'If not'], ['1. Is there a link?', 'cable, lamp, Wi-Fi symbol', 'plug, cable, switch'], ['2. Do I have an address?', '`ipconfig`', '169.254: DHCP'], ['3. Can I reach the router?', '`ping 192.168.1.1`', 'Wi-Fi, mask, router off'], ['4. Can I get outside?', '`ping 8.8.8.8`', 'router, provider'], ['5. Does the name work?', '`ping google.com`', 'DNS'], ['6. Does the page work?', 'browser', 'the server, or the proxy']),
        key('The first question that is answered with “no” shows you the floor.'),
      ),
      order('In which order do you check?', ['Cable and Wi-Fi', 'Own address', 'Ping to the gateway', 'Ping to 8.8.8.8', 'Ping to a name', 'Browser'], 'Two minutes. Without this order it can take two hours.'),
      note(
        'The tools',
        table(['Command', 'Says'], ['`ipconfig /all`, `ip a`', 'who am I?'], ['`ping address`', 'are you there, and how far?'], ['`tracert address`', 'where does it get stuck?'], ['`nslookup name`', 'what does DNS say?'], ['`curl -v https://…`', 'every single step of a page'], ['`netstat -an`, `ss -tln`', 'who is listening at which port?']),
        raw('txt', `Reply from 8.8.8.8: time=38ms TTL=117
Reply from 8.8.8.8: time=41ms TTL=117
Request timed out.
Reply from 8.8.8.8: time=39ms TTL=117

Lost = 1 (25% loss)`),
        'It answers, but one of four is lost. That is no “down”, that is a **bad line**: a loose plug, weak Wi-Fi, an overloaded provider. With 1% you notice it in calls, with 5% everything is torture.',
      ),
      match('What does it tell you?', { '“Request timed out”, always': 'the target is off, or does not answer to ping', '“Destination host unreachable”': 'there is no way there', '“could not find host”': 'the name is unknown: DNS', 'time=850ms': 'reachable, but slow' }, 'Some servers do not answer to ping on purpose. So a “timed out” alone does not prove anything. Try a second target.'),
      note(
        'Ask properly',
        'Before you kneel under the desk: four questions save most of the ways.',
        steps('**Who** is affected? One, one room, or everybody?', '**Since when**?', '**What was changed** before that? The answer is always “nothing”. Ask again', 'Does **anything** still work?'),
        table(['Affected', 'Look at'], ['one person', 'their device'], ['one room', 'the switch, the access point'], ['everybody', 'router, provider, server'], ['only one program', 'this program, its server']),
      ),
      pick('All 30 PCs in room 204 have no internet, room 205 does. Where do you look?', ['At the switch of room 204 and its cable', 'At each PC', 'At the provider', 'At the web server'], 'What do all affected ones have in common? There it is.'),
      note(
        'Change one thing',
        'You have an idea? Change **one** thing, and test. If it does not help, **change it back**. Whoever changes five things at once does not know afterwards what it was, and has maybe built in two new faults.',
        'And: exchange instead of brooding. Another cable, another port, another laptop. In a minute you know if it is the thing or the place.',
        'At the end write down what it was. In half a year it will come back.',
      ),
      sort('Which layer?', { 'Layer 1 and 2': ['No lamp at the port', 'The switch has no power'], 'Layer 3': ['Wrong gateway', 'IP address conflict'], 'Layer 4 to 7': ['Connection refused', 'Certificate has expired'] }, 'If ping works, the lower three are fine. So one single command clears half of the building.'),
      pick('ping to the server works. The website on it does not open: “connection refused”. What is it?', ['The web server program is not running', 'The cable', 'DNS', 'The router'], 'The computer is there, only nobody listens at port 443.'),
      pick('One PC reaches the printer and everything else in the network, but not the internet. Everybody else does. What do you check?', ['Its default gateway', 'The switch', 'The provider', 'The printer'], 'Inside works, outside does not: the door is missing, or it is wrong.'),
      value('Of 200 pings, 6 are lost. How many percent is that?', 3, '6 / 200. For a video call that is already annoying.'),
    ],
    ['From the bottom to the top: link, address, gateway, outside, name, page.', 'The first “no” shows the layer.', 'Who, since when, what was changed, what still works?', 'What do all affected ones have in common?', 'Change one thing, test, change it back.'],
    [
      pick('ping 192.168.1.1 works, ping 8.8.8.8 does not. Where is the problem?', ['At the router or at the provider', 'At the cable to the PC', 'At DNS', 'At the browser'], 'Up to the door everything is fine.'),
      pick('Which command shows the stops on the way?', ['tracert', 'ping', 'nslookup', 'ipconfig'], 'On Linux traceroute.'),
      pick('Which question do you ask first?', ['Is it only you, or everybody?', 'Which color is the PC?', 'Who is to blame?', 'Do you have the invoice?'], 'It cuts the search in half.'),
    ],
  ),

  lab(
    'On duty',
    'Seven calls in one morning. Find the fault, only with questions and commands',
    note('8:00', 'You are the only one in the IT office. The telephone rings. For each case you see what the person tells you, or what the command shows. Go from the bottom to the top.'),
    pick('Call 1. “My internet is broken!” `ipconfig` shows:', ['It got no address: check cable, port, DHCP', 'DNS is broken', 'The provider is down', 'The browser is old'], '169.254: nobody answered. She had moved the desk, and the cable was hanging in the air.', raw('txt', `IPv4 Address . . : 169.254.88.12
Subnet Mask  . . : 255.255.0.0
Default Gateway  :`)),
    pick('Call 2. “Only websites do not work, chat does.”', ['DNS', 'The cable', 'The gateway', 'The switch'], 'The way outside is there, the name is not found. The chat was still connected from before.', raw('txt', `> ping 8.8.8.8
Reply from 8.8.8.8: time=36ms
> ping google.com
could not find host google.com`)),
    pick('Call 3. From the registrar. What is wrong here?', ['The gateway is in another network', 'The mask is too big', 'The address is public', 'Nothing'], 'With /24, 192.168.2.1 is not in the network of 192.168.20.x. Somebody has forgotten a zero while typing.', raw('txt', `IPv4 Address . . : 192.168.20.226
Subnet Mask  . . : 255.255.255.0
Default Gateway  : 192.168.2.1`)),
    pick('Call 4. The whole building is dead, since ten minutes ago. All lamps on the switches flash like mad at the same time. What do you suspect?', ['A loop: somebody has plugged a cable into the switch twice', 'Too many visitors', 'A virus on a phone', 'DNS'], 'A broadcast storm. Pull out cables one after the other, until it is quiet. The cleaning crew had tidied up a cable.'),
    pick('Call 5. “The new web server cannot be reached from outside. Inside it works.” What do you check first?', ['Port forwarding or firewall at the router', 'The keyboard of the server', 'The color of the page', 'Its DHCP lease'], 'Inside it works, so server and program are fine. The door to the outside is closed.'),
    pick('Call 6. Video calls stutter in the conference room. Downloads work.', ['Weak Wi-Fi with losses: 5 GHz, or a cable for the room', 'More bandwidth from the provider', 'A new camera', 'Change the DNS server'], 'TCP repeats lost packets, so downloads only get slower. Calls use UDP, there you hear every gap.', raw('txt', `> ping 192.168.1.1
time=3ms
time=212ms
Request timed out.
time=9ms`)),
    order('Call 7. “The enrollment page does not open for anybody.” In which order do you check?', ['Can I open it myself?', 'Does the server answer to ping?', 'Is anybody listening at port 443?', 'What does the log of the web server say?', 'What was changed last?'], 'At the end: the certificate had expired last night. It is written in every calendar, except for the one of the person responsible.'),
    match('What was it?', { 'Call 1': 'cable, layer 1', 'Call 2': 'DNS, layer 7', 'Call 3': 'gateway, layer 3', 'Call 4': 'loop, layer 2' }, 'Four calls, four layers. The model from the first class is not only for the exam.'),
    pick('11:30. It is quiet. What do you do now?', ['Write down each case: what it was, how you found it, what would prevent it', 'Nothing until the next call', 'Turn off the phone', 'Buy a new switch'], 'Labels on the cables, a reminder for the certificate, a switch that detects loops. Next month there are three calls instead of seven.'),
  ),
];
