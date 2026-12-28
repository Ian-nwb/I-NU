/** Basic Networking, first half: from the cable to the address plan. */
import { draw, rect, txt } from './draw.ts';
import { careful, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, tryit, value, type Block, type Maker, type Rnd } from './types.ts';

/* ------------------------------------------------ a little address math */
const num = (ip: string) => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0);
const ip = (n: number) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
const size = (p: number) => 2 ** (32 - p);
const net = (a: string, p: number) => ip(Math.floor(num(a) / size(p)) * size(p));
const cast = (a: string, p: number) => ip(num(net(a, p)) + size(p) - 1);
const somewhere = (r: Rnd, p: number) => {
  const a = `192.168.${int(r, 0, 30)}.${int(r, 1, 254)}`;
  return a === net(a, p) || a === cast(a, p) ? `${a.split('.').slice(0, 3).join('.')}.${Number(a.split('.')[3]) + (a === net(a, p) ? 1 : -1)}` : a;
};
const network: Maker = (r) => {
  const p = int(r, 25, 29);
  const a = somewhere(r, p);
  return value(`Which network does \`${a}/${p}\` belong to? Only the address.`, net(a, p), `/${p} means blocks of ${size(p)}. ${a.split('.')[3]} lies in the block that begins at ${net(a, p).split('.')[3]}.`);
};
const broadcast: Maker = (r) => {
  const p = int(r, 25, 29);
  const a = somewhere(r, p);
  return value(`What is the broadcast address of the network in which \`${a}/${p}\` lies?`, cast(a, p), `Blocks of ${size(p)}: it goes from ${net(a, p)} to ${cast(a, p)}. The last one is the broadcast.`);
};
const hosts: Maker = (r) => {
  const p = int(r, 22, 30);
  return value(`How many devices fit into a /${p} network?`, size(p) - 2, `32 − ${p} = ${32 - p} bits remain for devices. 2 to the power of ${32 - p} is ${size(p)}, minus network and broadcast: ${size(p) - 2}.`);
};
const together: Maker = (r) => {
  const p = int(r, 25, 28);
  const base = `10.0.${int(r, 0, 9)}`;
  const block = int(r, 0, 256 / size(p) - 2) * size(p);
  const a = block + int(r, 1, size(p) - 2);
  const same = r() < 0.5;
  let b = same ? block + int(r, 1, size(p) - 2) : block + size(p) + int(r, 1, 6);
  if (a === b) b = a === block + 1 ? a + 1 : a - 1;
  return pick(`Mask /${p}. Can \`${base}.${a}\` and \`${base}.${b}\` talk directly, without a router?`, same ? ['Yes', 'No'] : ['No', 'Yes'], `Blocks of ${size(p)}. ${a} lies in ${Math.floor(a / size(p)) * size(p)} to ${Math.floor(a / size(p)) * size(p) + size(p) - 1}, and ${b} lies in ${Math.floor(b / size(p)) * size(p)} to ${Math.floor(b / size(p)) * size(p) + size(p) - 1}.`);
};
const prefix: Maker = (r) => {
  const n = int(r, 3, 480);
  let p = 30;
  while (size(p) - 2 < n) p--;
  return value(`You need a network for ${n} devices, as small as possible. Which number stands behind the slash?`, [p, `/${p}`], `/${p} holds ${size(p) - 2}. /${p + 1} would only hold ${size(p + 1) - 2}, too few.`);
};
/** The 32 bits of an address, with the border of the mask. */
function bits(a: string, p: number, cap: string): Block {
  const s = a.split('.').map((x) => Number(x).toString(2).padStart(8, '0')).join('');
  const W = 276 / 16;
  const out = [...s].map((b, i) => rect((i % 16) * W + 0.6, Math.floor(i / 16) * 42 + 16, W - 1.2, 24, i < p ? 'a' : 'g', 2) + txt((i % 16) * W + W / 2, Math.floor(i / 16) * 42 + 32, b, i < p ? 'w' : 'd'));
  a.split('.').forEach((x, i) => out.push(txt((i % 2) * 138 + 69, Math.floor(i / 2) * 42 + 11, x)));
  return draw(276, 86, out.join(''), cap);
}

/** The same data, with one more envelope in each row. */
function envelopes(): Block {
  const heads = [['TCP', 40, 'a', 'w'], ['IP', 30, 'g', 'd'], ['Eth', 34, 'r', 'w']] as const;
  const s = [0, 1, 2, 3].map((row) => {
    const y = row * 32 + 2;
    let x = 138;
    const out = [rect(x, y, 120, 25, 's'), txt(x + 60, y + 17, 'your data', 'b')];
    for (const [name, w, c, t] of heads.slice(0, row)) {
      x -= w + 2;
      out.push(rect(x, y, w, 25, c), txt(x + w / 2, y + 17, name, t));
    }
    if (row === 3) out.push(rect(260, y, 14, 25, 'r'));
    return out.join('');
  });
  return draw(276, 128, s.join(''), 'Data, segment, packet, frame');
}
/** The eight wires in a plug, in their real colors. */
function wires(): Block {
  const [orange, green, blue, brown] = ['#e8842c', '#2fa866', '#2f57c4', '#8b5e3c'];
  const s = [[1, orange], [0, orange], [1, green], [0, blue], [1, blue], [0, green], [1, brown], [0, brown]].map(([white, c], i) => {
    const x = i * 34 + 4;
    return `<rect x="${x}" y="4" width="27" height="46" rx="4" style="fill:${white ? '#fff' : c};stroke:${c};stroke-width:2"/>${white ? `<rect x="${x + 9}" y="4" width="9" height="46" style="fill:${c}"/>` : ''}${txt(x + 13.5, 68, i + 1, 'b')}`;
  });
  return draw(276, 72, s.join(''), '1 white-orange, 2 orange, 3 white-green, 4 blue, 5 white-blue, 6 green, 7 white-brown, 8 brown');
}

export const NE1A = [
  lesson(
    'Layers',
    'say what each layer does, and what happens to your message on the way down',
    [
      note(
        'A parcel to Cebu',
        'You write a letter to Lola. You put it into an envelope with her name. The post office puts it into a bag for Cebu. The bag goes into a container, the container onto a ship. The captain does not know Lola. And Lola does not know which ship it was.',
        'Networks are built in exactly this way: in **layers**. Each one has one job, uses the one below it, and knows nothing about the rest. So you can exchange the Wi-Fi for a cable, and your browser does not even notice it.',
      ),
      note(
        'Seven, or four',
        'The model from the textbook is called **OSI** and has seven layers. The internet itself manages with four. You need both: one for the exam, one for life.',
        table(['OSI', 'Name', 'Job', 'TCP/IP'], ['7', 'Application', 'what you want: a page, a mail', 'Appli\u00adcation'], ['6', 'Presen\u00adtation', 'format, encryption', '"'], ['5', 'Session', 'keeps a conversation open', '"'], ['4', 'Transport', 'which program? complete?', 'Transport'], ['3', 'Network', 'the way through the world', 'Internet'], ['2', 'Data link', 'to the next device', 'Link'], ['1', 'Physical', 'voltage, light, radio', '"']),
        '“**P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way”, from 1 to 7. Everybody learns this sentence, and nobody ever forgets it.',
      ),
      order('From the bottom to the top.', ['Physical', 'Data link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'], 'Please Do Not Throw Sausage Pizza Away.'),
      note(
        'Packing',
        'On the way down, each layer puts **its own header** in front, like an envelope around an envelope. It is called encapsulation.',
        envelopes(),
        table(['Layer', 'What the piece is called', 'Which address'], ['4 Transport', '**segment**', 'port: which program'], ['3 Network', '**packet**', 'IP address: which computer in the world'], ['2 Data link', '**frame**', 'MAC address: which device in this room']),
        'At the other end everything is unpacked in reverse order. The router on the way only opens the envelope up to layer 3, looks at the IP address, and packs it into a new frame.',
      ),
      match('Which address is it?', { '443': 'port, layer 4', '203.0.113.9': 'IP address, layer 3', '3C:52:82:0A:77:1E': 'MAC address, layer 2', 'www.mail.example': 'name, layer 7' }, 'Four kinds of address, each for its own layer. Mixing them up is the most frequent mistake at the beginning.'),
      note(
        'Why packets at all?',
        'In the old telephone network a line was reserved for you alone, even if you kept silent. In the internet everything is cut into small pieces, **up to 1,500 bytes** each, and everybody shares the lines. Your film goes between the mails of others.',
        'If a piece is lost, only this one is sent again. And if a line is cut, the next ones take another way. That was the idea of the 1960s, and it still carries everything.',
      ),
      value('A photo has 3,000,000 bytes. In each packet there is room for 1,460 bytes of it. How many packets, rounded up?', 2055, '3,000,000 / 1,460 = 2,054.8. Each of them finds its way alone.'),
      sort('Which layer is the problem?', { 'Layer 1': ['The cable is not plugged in', 'A rat has bitten through the fiber'], 'Layer 3': ['Wrong IP address', 'No way to the other network'], 'Layer 7': ['The web server answers “404”', 'Wrong password'] }, 'A technician says: “That is a layer 8 problem.” Layer 8 is the person in front of the screen.'),
      pick('Why is it good that the layers do not know each other?', ['One can be exchanged without touching the others', 'It saves power', 'It is more secret', 'It is not good'], 'Wi-Fi instead of cable, HTTP/3 instead of HTTP/2, IPv6 instead of IPv4. The rest keeps working.'),
    ],
    ['Seven layers in OSI, four in TCP/IP.', 'Each layer adds its own header: encapsulation.', 'Segment, packet, frame. Port, IP address, MAC address.', 'A router looks at layer 3, a switch at layer 2.', 'Everything is cut into packets of up to 1,500 bytes.'],
    [
      pick('On which layer do IP addresses live?', ['3, Network', '2, Data link', '4, Transport', '7, Application'], 'And MAC addresses one below, ports one above.'),
      pick('What is a piece on layer 2 called?', ['Frame', 'Packet', 'Segment', 'Letter'], 'Segment on 4, packet on 3, frame on 2.'),
      (r) => {
        const [n, name, job] = one(r, [[1, 'Physical', 'voltage, light and radio waves'], [2, 'Data link', 'the way to the next device in the same network'], [3, 'Network', 'the way through several networks'], [4, 'Transport', 'ports, and whether everything has arrived'], [7, 'Application', 'what the programs talk about']] as const);
        return value(`Which number has the OSI layer that takes care of ${job}?`, n, `Layer ${n}, ${name}.`);
      },
    ],
  ),

  lesson(
    'Copper, glass and air',
    'choose the right cable, and make a plug that works',
    [
      note(
        'Twisted, for a reason',
        'In a network cable there are eight wires, twisted in **four pairs**. Every wire is also an antenna, and catches disturbances. If two are twisted, both catch the same, and the difference between them stays clean. Untwist them too much at the plug, and it is gone.',
        table(['Category', 'Speed', 'How far'], ['Cat 5e', '1 Gbit/s', '100 m'], ['Cat 6', '1 Gbit/s, 10 up to 55 m', '100 m'], ['Cat 6A', '10 Gbit/s', '100 m'], ['Cat 8', '25 to 40 Gbit/s', '30 m, server rooms']),
        key('Copper: 100 meters, then it is over. After that a switch, or glass.'),
      ),
      pick('A classroom building is 180 m away. What do you lay?', ['Fiber', 'A Cat 6 cable with 180 m', 'Two Cat 5e cables, twisted together', 'A USB cable'], 'Copper ends at 100 m. And between buildings, fiber also protects you from lightning: glass does not conduct.'),
      note(
        'Making a plug',
        'The plug is called **RJ45**. The order of the colors after standard **T568B**, with the clip pointing away from you, from left to right:',
        wires(),
        steps('Strip 3 cm of the outer cover', 'Untwist, sort, pull straight', 'Cut to the same length, about 1.3 cm', 'Push in until all eight touch the front', 'Crimp, and then **test**'),
        'Both ends the same: a **straight** cable, for everything today. In the past one needed a **crossover** cable between two equal devices. Modern ports find that out by themselves (Auto-MDIX).',
      ),
      order('T568B, wires 1 to 4.', ['White-orange', 'Orange', 'White-green', 'Blue'], 'Then white-blue, green, white-brown, brown. Yes, green is separated. That is on purpose, because of old telephones.'),
      pick('The tester shows 1, 2, 3, 4, 5, then nothing, 7, 8. What is wrong?', ['Wire 6 has no contact', 'The cable is too long', 'The switch is off', 'Wrong category'], 'Cut it off, do it again. Everybody throws away twenty plugs before it works at the first try.'),
      note(
        'Light through glass',
        'In a **fiber**, light runs through a glass thread that is as thin as a hair. No electricity, no disturbance, and enormous distances.',
        table(['', 'Single-mode', 'Multi-mode'], ['Core', '9 µm, one ray of light', '50 µm, many rays'], ['Distance', '10 to over 100 km', 'a few hundred meters'], ['For', 'between cities, to your house', 'in the server room'], ['Jacket, mostly', 'yellow', 'aqua or orange']),
        careful('Never look into a fiber. The light is invisible, and it can burn the eye without you feeling anything.'),
        'And nearly all traffic between continents runs through cables on the bottom of the sea, not over satellites. Over 500 of them. When you stream a film from the USA, it swims.',
      ),
      value('Light in glass covers 200 km per millisecond. A server is 12,000 km away. How many ms does it take at least, there **and back**?', 120, '12,000 / 200 = 60 one way. No provider in the world can sell you less. It is physics.'),
      note(
        'Two numbers, not one',
        table(['', 'Bandwidth', 'Latency'], ['Is', 'how much per second', 'how long until the first piece arrives'], ['Unit', 'Mbit/s', 'ms'], ['Street', 'number of lanes', 'length of the way'], ['Important for', 'downloads, films', 'games, calls']),
        'A truck full of hard disks from Manila to Baguio has a gigantic bandwidth, and a latency of five hours.',
        careful('Internet is sold in Mega**bit**, files are shown in Mega**byte**. 8 bits are 1 byte. So 100 Mbit/s are at most **12.5 MB/s**.'),
      ),
      value('A game has 45 GB (45,000 MB). Your line has 200 Mbit/s. How many **minutes** does it take, at best?', 30, '200 / 8 = 25 MB/s. 45,000 / 25 = 1,800 s = 30 minutes.'),
      sort('Bandwidth or latency?', { Bandwidth: ['The film only comes in low quality', 'The update takes three hours'], Latency: ['In the game you shoot, and the other one is no longer there', 'In the call you always talk at the same time'] }, '“I will buy a faster line” helps with the first, hardly ever with the second.'),
      match('Which cable?', { 'From the switch to the PC, 20 m': 'Cat 6', 'From building to building, 400 m': 'single-mode fiber', 'Camera without a power socket': 'Cat 6 with PoE', 'Two servers in one rack': 'short multi-mode or DAC cable' }, 'PoE, power over Ethernet: the network cable also brings the electricity. Practical for cameras, telephones and access points on the ceiling.'),
    ],
    ['Four twisted pairs, at most 100 m.', 'T568B: white-orange, orange, white-green, blue, white-blue, green, white-brown, brown.', 'Fiber: far, fast, no lightning. Never look into it.', 'Bandwidth: how much. Latency: how soon.', '8 Mbit/s are 1 MB/s.'],
    [
      (r) => {
        const [mb, line] = [int(r, 2, 40) * 100, one(r, [40, 80, 100, 200, 400])];
        const s = mb / (line / 8);
        return Number.isInteger(s) ? value(`A file has ${mb.toLocaleString('en-US')} MB, the line ${line} Mbit/s. How many seconds, at best?`, s, `${line} / 8 = ${line / 8} MB/s. ${mb.toLocaleString('en-US')} / ${line / 8} = ${s}.`) : value(`How many MB/s are ${line} Mbit/s, at best?`, line / 8, `Divide by 8: ${line / 8}.`);
      },
      pick('How long may a copper network cable be?', ['100 m', '10 m', '1 km', '500 m'], 'Including the patch cables at both ends.'),
      pick('Why are the wires twisted?', ['Against disturbances', 'So that they are stronger', 'Because of the color', 'To save copper'], 'Both wires of a pair catch the same, and the difference stays clean.'),
    ],
  ),

  lesson(
    'The switch, and who sits where',
    'explain how a switch learns, and how an IP address becomes a MAC address',
    [
      note(
        'The serial number of the network card',
        'Every network card has a **MAC address**: 48 bits, written as twelve hex digits: `3C:52:82:0A:77:1E`. The first half belongs to the manufacturer, the second half is counted.',
        'It is only good for the **same network**. Outside of it nobody knows it. Like a first name: enough in the family, useless in Manila.',
        'One of them is special: `FF:FF:FF:FF:FF:FF` means **everybody**. A broadcast.',
        'Phones today invent a new MAC for each Wi-Fi, so that shopping malls cannot follow you.',
      ),
      note(
        'A switch learns names',
        'The predecessor of the switch was called **hub**, and was stupid: what came in at one port went out at all others. Everybody heard everything. A **switch** looks at the frames and remembers: “This MAC came in at port 3. So she sits at port 3.”',
        table(['Port', 'MAC'], ['1', 'Ana’s laptop'], ['2', 'Printer'], ['3', 'Ben’s PC']),
        steps('A frame comes in at port 1. The switch notes down the **sender**: she is at port 1', 'Is the **receiver** in the table? Then only out at this port', 'Not known? Out at all ports except for the one where it came from. That is called **flooding**', 'If somebody answers, it knows him from then on'),
      ),
      pick('A new PC sends its first frame to the printer. The switch knows the printer, but not the PC. What happens?', ['It notes down the PC, and sends the frame only to the printer', 'It floods the frame', 'It throws it away', 'It asks the router'], 'From the sender it learns, for the receiver it looks up.'),
      value('A switch has 24 ports, all in use. It gets a frame for a MAC that it does not know. Out of how many ports does it send it?', 23, 'All except for the one where it came in.'),
      note(
        'ARP: who has this IP?',
        'You want to send something to 192.168.1.20. The packet has the IP address, but the frame needs a **MAC**. Which one? So you ask everybody:',
        raw('txt', `Broadcast: Who has 192.168.1.20?
           Tell 192.168.1.10
Answer:    192.168.1.20 is at
           3C:52:82:0A:77:1E`),
        'You remember the answer for a few minutes. With `arp -a` you see your list.',
        careful('ARP believes everybody. Whoever answers first “that is me” gets the traffic. So in foreign networks only what is encrypted is safe. HTTPS protects you here.'),
      ),
      order('Ana’s PC sends something to the printer in the same network, for the first time.', ['Ana knows the IP address', 'ARP request to everybody', 'The printer answers with its MAC', 'Ana builds the frame with this MAC', 'The switch sends it only to the printer’s port'], 'All that in less than a millisecond.'),
      note(
        'The loop',
        'Somebody is tidying up and sees a loose cable end hanging from the switch. He plugs it in, into the same switch. A broadcast comes in, goes out everywhere, comes back over the loop, goes out everywhere … In two seconds the whole network is full. **Broadcast storm.** All lights are flashing, nothing works.',
        'Better switches detect that and close one port. It is called **spanning tree**, and it comes in Advanced Networking. Cheap ones do not. So if in a school everything is suddenly dead: look for the cable that somebody has “tidied up”.',
      ),
      sort('What does it look at?', { 'MAC address': ['Switch', 'Access point'], 'IP address': ['Router'], Nothing: ['Hub', 'Cable'] }, 'Layer 2, layer 3, layer 1.'),
      match('What is it?', { 'FF:FF:FF:FF:FF:FF': 'everybody in this network', 'ARP': 'from the IP to the MAC', Flooding: 'out at all ports, because the target is not known', 'MAC table': 'which device sits at which port' }, 'Four terms, one class.'),
      pick('Two computers have the same IP address by mistake. What do you notice?', ['Now one works, now the other, and nobody knows why', 'Both work normally', 'The switch burns', 'Nothing at all'], 'ARP gets two answers. Windows warns with “IP address conflict”. That is why one lets addresses be given out automatically.'),
    ],
    ['MAC address: 48 bits, only valid in the same network.', 'A switch learns from the sender, and looks up the receiver.', 'Unknown receiver: flooding.', 'ARP asks everybody: who has this IP?', 'A loop of cables kills the network.'],
    [
      pick('How does a switch learn who sits where?', ['From the sender’s MAC of each frame', 'Somebody types it in', 'It asks the router', 'From the IP address'], 'And it forgets after some minutes of silence.'),
      pick('What is ARP for?', ['Finding the MAC address for an IP address', 'Giving out IP addresses', 'Turning names into numbers', 'Encrypting'], 'Only within the same network.'),
      pick('What does a switch do with a broadcast?', ['It sends it out at all other ports', 'It ignores it', 'It sends it only to the router', 'It stores it'], 'That is why networks should not become too big.'),
    ],
  ),

  lesson(
    'IP addresses',
    'read an address with its mask, and tell which addresses are reserved',
    [
      note(
        'Barangay and house number',
        'An IPv4 address has **32 bits**, written as four numbers from 0 to 255. It consists of two parts: at the front the **network**, at the back the **device**. Like barangay and house number.',
        'Where is the border? The **mask** says it. Or shorter: the number behind the slash.',
        bits('192.168.1.20', 24, '192.168.1.20/24. Blue: network, 24 bits. Yellow: device, 8 bits'),
        table(['Written', 'Means'], ['`/24`', 'the first 24 bits are the network'], ['`255.255.255.0`', 'exactly the same, written long']),
        'Everybody with the same blue part is in the same network, and can talk directly. All others only over the router.',
      ),
      pick('192.168.1.20/24 and 192.168.2.20/24. Same network?', ['No, the third number is different', 'Yes, both begin with 192.168', 'Yes, both end with 20', 'It depends on the cable'], '/24: the first three numbers have to be equal.'),
      note(
        'Two addresses are taken',
        'In each network, the first and the last address do not belong to anybody:',
        table(['Address', 'What'], ['192.168.1.**0**', 'the network itself: all device bits 0'], ['192.168.1.1 to .254', '**254** devices'], ['192.168.1.**255**', 'broadcast: all device bits 1']),
        key('Devices = 2 to the power of (32 − prefix), minus 2.'),
      ),
      value('How many devices fit into a /24?', 254, '2⁸ = 256, minus 2.'),
      note(
        'Only for inside',
        'There are 4.3 billion IPv4 addresses. For 8 billion people with phones, laptops and TVs that is not enough. So there are ranges that everybody may use at home, as often as they like. Outside they are not valid.',
        table(['Private range', 'How many'], ['`10.0.0.0/8`', '16.7 million'], ['`172.16.0.0/12` (to 172.31)', '1 million'], ['`192.168.0.0/16`', '65,536']),
        'Your router has **one** public address, and exchanges the private ones for it on the way out. It is called **NAT**. So 40 devices surf over one address.',
        'Some more special ones:',
        table(['Address', 'Means'], ['`127.0.0.1`', 'myself, localhost'], ['`169.254.x.x`', '“nobody gave me an address.” DHCP is broken'], ['`0.0.0.0`', 'all, or none yet'], ['`8.8.8.8`', 'Google’s DNS, good for testing']),
      ),
      sort('Private or public?', { Private: ['192.168.0.15', '10.4.7.1', '172.20.1.9'], Public: ['8.8.8.8', '172.40.1.9', '203.177.10.4'] }, 'With 172 only 16 to 31 are private. That is a favorite question in exams.'),
      pick('Your PC has the address 169.254.33.7. What does that tell you?', ['It got no answer from the DHCP server', 'It is on the internet', 'It is a server', 'Everything is fine'], 'It has invented one for itself. Check cable, Wi-Fi, router.'),
      note(
        'Where do you see yours?',
        table(['System', 'Command'], ['Windows', '`ipconfig`, more with `ipconfig /all`'], ['Linux', '`ip a`'], ['Phone', 'Settings, Wi-Fi, details']),
        raw('txt', `IPv4 Address . . . : 192.168.1.20
Subnet Mask  . . . : 255.255.255.0
Default Gateway  . : 192.168.1.1`),
        'Three lines, everything important. The **gateway** is the router: the door to all other networks. If it is missing, you can reach the printer, but not the internet.',
      ),
      match('What do you need it for?', { 'IP address': 'who am I?', 'Subnet mask': 'who is in my network?', 'Default gateway': 'who takes care of the rest?', 'DNS server': 'who knows the names?' }, 'Every device needs these four, no matter if printer or server.'),
      pick('PC: 192.168.1.20/24, gateway: 192.168.10.1. What is wrong?', ['The gateway is not in the same network, so it cannot be reached', 'Nothing', 'The PC needs a bigger number', '/24 is forbidden'], 'To get to the door, it has to be in your room.'),
    ],
    ['32 bits: at the front the network, at the back the device.', 'The mask or the slash shows the border.', 'First address: network. Last: broadcast.', 'Private: 10, 172.16 to 172.31, 192.168.', '169.254: no DHCP. 127.0.0.1: myself.'],
    [
      hosts,
      (r) => {
        const [a, w] = one(r, [['10.200.3.4', 'Private'], ['172.31.0.9', 'Private'], ['172.32.0.9', 'Public'], ['192.168.44.1', 'Private'], ['192.169.1.1', 'Public'], ['11.0.0.1', 'Public']] as const);
        return pick(`Is \`${a}\` private or public?`, w === 'Private' ? ['Private', 'Public'] : ['Public', 'Private'], 'Private are 10.x.x.x, 172.16 to 172.31, and 192.168.x.x. Nothing else.');
      },
      pick('What does the default gateway do?', ['It is the way to all other networks', 'It gives out names', 'It is the first PC', 'It protects from viruses'], 'Mostly your router.'),
    ],
  ),

  lesson(
    'Cutting networks',
    'find network, broadcast and number of devices of any /25 to /30, in your head',
    [
      note(
        'Why cut at all?',
        'A school has one network with 254 places. In it are students, teachers, the registrar and cameras, all together. A student can try to log in to the registrar’s server. Each broadcast wakes up everybody. So one cuts it into smaller ones: **subnets**.',
        'You do that by moving the border to the right. You take bits away from the devices and give them to the network.',
        bits('192.168.1.0', 26, '/26: two more bits for the network. So 2² = 4 networks, and 6 bits remain'),
        table(['Prefix', 'Size of a block', 'Devices'], ['/24', '256', '254'], ['/25', '128', '126'], ['/26', '64', '62'], ['/27', '32', '30'], ['/28', '16', '14'], ['/29', '8', '6'], ['/30', '4', '2']),
        'Always half of it. Learn this table by heart, like the multiplication table. It pays off for thirty years.',
      ),
      value('How big is a block in a /27?', 32, '32 − 27 = 5 bits, 2⁵ = 32.'),
      note(
        'The trick with the blocks',
        'To which network does **192.168.1.77/26** belong? You do not need binary for it.',
        steps('/26: blocks of **64**', 'Count: 0, 64, 128, 192', '77 lies between 64 and 128', 'So network **192.168.1.64**, broadcast is the last one before the next block: **192.168.1.127**', 'Devices: .65 to .126'),
        draw(276, 66, [0, 64, 128, 192].map((b, i) => rect(i * 69 + 1, 16, 67, 26, i === 1 ? 'g' : 's') + txt(i * 69 + 3, 58, b, 't', 'start') + txt(i * 69 + 34, 33, i === 1 ? '.77' : '', 'd')).join('') + txt(274, 58, '255', 't', 'end'), 'Four blocks of 64. 77 lies in the second one'),
        key('Size of a block, count up, in which one does it lie? First one: network. Last one: broadcast.'),
      ),
      value('192.168.5.130/25. Which network?', '192.168.5.128', 'Blocks of 128: 0 and 128. 130 lies in the second one.'),
      value('192.168.5.130/25. Which broadcast?', '192.168.5.255', 'The last one of the block 128 to 255.'),
      value('10.0.0.45/28. Which network?', '10.0.0.32', 'Blocks of 16: 0, 16, 32, 48. 45 lies between 32 and 48.'),
      note(
        'The mask, written long',
        'In many devices you still have to type the mask as four numbers. The last one is **256 minus the size of the block**.',
        table(['Prefix', 'Mask'], ['/25', '255.255.255.128'], ['/26', '255.255.255.192'], ['/27', '255.255.255.224'], ['/28', '255.255.255.240'], ['/29', '255.255.255.248'], ['/30', '255.255.255.252']),
        '/27: 256 − 32 = 224. That is all.',
      ),
      value('Mask of a /28, only the last number?', 240, '256 − 16.'),
      pick('The mask 255.255.255.192. Which prefix is that?', ['/26', '/25', '/27', '/28'], '256 − 192 = 64, and blocks of 64 are /26.'),
      note(
        'And above /24?',
        'Then the third number changes. A **/22** is four /24 together: 1,024 addresses, blocks of **4** in the third number. 172.16.**9**.200/22: 0, 4, 8, 12, so network 172.16.**8**.0, broadcast 172.16.**11**.255.',
        'The same trick, only one place further to the left.',
      ),
      value('172.16.21.5/22. Which network?', '172.16.20.0', 'Blocks of 4 in the third number: 16, 20, 24. 21 lies in the block of 20.'),
      note(
        'Check yourself',
        tryit('js', 'A small calculator. Change the address and the number behind the slash, and first work it out in your head.', `const address = "192.168.1.77", prefix = 26;

const n = address.split(".").reduce((a, x) => a * 256 + Number(x), 0);
const text = (x) => [24, 16, 8, 0].map((s) => Math.floor(x / 2 ** s) % 256).join(".");
const size = 2 ** (32 - prefix);
const first = Math.floor(n / size) * size;
console.log("network  ", text(first));
console.log("devices  ", text(first + 1), "to", text(first + size - 2));
console.log("broadcast", text(first + size - 1));
console.log("how many ", size - 2);`),
        'Do ten of them by hand. After the tenth one you will not even need the pencil.',
      ),
      order('You are given an address and a prefix. What do you do?', ['Size of the block: 2 to the power of (32 − prefix)', 'Count up in blocks', 'In which block does the address lie?', 'First one is the network, last one the broadcast'], 'Ten seconds, with a bit of practice.'),
    ],
    ['/25: 128, /26: 64, /27: 32, /28: 16, /29: 8, /30: 4.', 'Count up in blocks: first is network, last is broadcast.', 'Devices: size of the block minus 2.', 'Mask: 256 minus the size of the block.', 'Above /24 the same trick in the third number.'],
    [network, network, broadcast, broadcast, hosts, together],
  ),

  lesson(
    'Networks that fit',
    'make a plan with networks of different sizes, without wasting addresses',
    [
      note(
        'One size does not fit all',
        'You have 192.168.10.0/24 and four groups: 60 students, 28 teachers, 12 in the office, and a line between two routers with 2 addresses. If you cut it into four equal parts of 62, that just works. But the line gets 62 addresses for 2 devices, and if a fifth group comes, there is nothing left.',
        'So each one gets a network that **fits**. That is called **VLSM**, variable length subnet mask. It sounds like an engine part, and is quite simple:',
        steps('Sort by size, the **biggest first**', 'For each one take the smallest block that is big enough', 'Put them one behind the other'),
      ),
      note(
        'Done by hand',
        table(['Who', 'Needs', 'Prefix', 'Network'], ['Students', '60', '/26 (62)', '.0'], ['Teachers', '28', '/27 (30)', '.64'], ['Office', '12', '/28 (14)', '.96'], ['Line', '2', '/30 (2)', '.112']),
        draw(276, 60, [[0, 64, 'Students'], [64, 32, 'Teach.'], [96, 16, 'Off.'], [112, 4, ''], [116, 140, 'free']].map(([a, n, t], i) => rect((Number(a) / 256) * 276 + 0.7, 8, (Number(n) / 256) * 276 - 1.4, 28, ['a', 'g', 'r', 'k', 's'][i]) + txt(((Number(a) + Number(n) / 2) / 256) * 276, 26, t as string, i === 1 ? 'd' : i === 4 ? 't' : 'w') + (i < 3 || i === 4 ? txt((Number(a) / 256) * 276, 52, a as number, 't', 'start') : '')).join(''), 'More than half is still free'),
        careful('Do not forget the **router**. It needs an address in each network as well. So 30 PCs plus router are 31, and a /27 with 30 is too small.'),
      ),
      value('You need a network for 25 PCs, 4 printers and the router. Which prefix, as small as possible?', [27, '/27'], '25 + 4 + 1 = 30. A /27 holds exactly 30. But plan some reserve!'),
      value('And for 50 phones, plus the router?', [26, '/26'], '51 devices. A /27 only holds 30, a /26 holds 62.'),
      note(
        'Why the biggest first?',
        'Blocks may only begin at multiples of their size. A /26 can begin at 0, 64, 128 or 192, not at 48. If you put the small ones first, holes appear in front of the big ones.',
        raw('txt', `wrong:  office  .0/28
        students .16/26  <- not possible!
        students .64/26  <- 48 wasted
right:  students .0/26
        office  .64/28`),
      ),
      pick('Which one is a possible network?', ['192.168.1.96/27', '192.168.1.48/27', '192.168.1.80/26', '192.168.1.100/28'], '/27 goes in steps of 32: 0, 32, 64, 96. The others do not begin at a multiple of their size.'),
      order('In which order do you give out the blocks?', ['100 devices', '50 devices', '20 devices', '2 devices'], 'Biggest first, always.'),
      note(
        'The other direction: together',
        'A router does not want to know 64 small networks. If they lie side by side, you can describe them with **one** line: 10.1.0.0/24 to 10.1.63.0/24 are together 10.1.0.0/**18**. That is called **summarizing**, and without it the routers of the internet would have burst long ago.',
        'So give each building a block of its own, in which its networks lie. Then outside only one line is needed per building.',
      ),
      value('The networks 10.5.0.0/24, 10.5.1.0/24, 10.5.2.0/24 and 10.5.3.0/24 are to become one. Which prefix?', [22, '/22'], 'Four times as many addresses, so two bits less: 24 − 2.'),
      note(
        'A good plan is boring',
        list('The **same** pattern everywhere: router always .1, printers .10 to .19, automatic addresses from .100', 'Leave room: twice what you need today', 'The number of the network should say something: VLAN 20 is 10.0.**20**.0', '**Write it down**: a table that everybody can find'),
        'In five years somebody will have to work with it. Probably you, and you will have forgotten everything.',
      ),
      sort('Good or bad plan?', { Good: ['The router always has .1', 'Half of the addresses are free', 'Guests have their own network'], Bad: ['Each PC has an address that somebody has thought up', 'The plan exists only in the head of the administrator'] }, 'The last one is the most dangerous one. Administrators win in the lottery, too.'),
      pick('For a line between two routers you need two addresses. What do you take?', ['/30', '/24', '/32', '/28'], 'Block of 4, two of them usable. (Modern routers also manage with /31.)'),
    ],
    ['VLSM: each network gets the size that it needs.', 'Biggest first, smallest fitting block, one behind the other.', 'A block begins at a multiple of its size.', 'Count the router as well, and leave room.', 'Networks side by side can be summarized.'],
    [prefix, prefix, prefix, network, pick('Why do you begin with the biggest network?', ['Otherwise holes appear, because blocks must begin at multiples of their size', 'Because it is the most important one', 'It does not matter', 'So that the router is faster'], 'And at the end there is no space for it.')],
  ),

  lab(
    'An address plan for a school',
    'One network, five departments, and nobody has written anything down so far',
    note('The order', 'You get **192.168.20.0/24**, 256 addresses. The school has:', table(['Department', 'Devices'], ['Computer lab', '100'], ['Teachers', '45'], ['Cameras', '20'], ['Registrar', '10'], ['Line to the router outside', '2']), 'In each network the router needs an address, too. Work on paper.'),
    order('First the order.', ['Computer lab, 101', 'Teachers, 46', 'Cameras, 21', 'Registrar, 11', 'Line, 2'], 'Biggest first, with the router counted in. (On the line there are only the two routers.)'),
    value('Prefix for the computer lab, with 101 devices?', [25, '/25'], '/26 holds 62, too few. /25 holds 126.'),
    value('It begins at 192.168.20.0. Where does the next network begin?', '192.168.20.128', 'A /25 is 128 big.'),
    value('Prefix for the teachers, 46 devices?', [26, '/26'], '62 fit in.'),
    value('The teachers begin at .128. What is their broadcast?', '192.168.20.191', '128 + 64 − 1.'),
    value('Cameras: 21 devices, beginning at .192. Prefix?', [27, '/27'], '30 fit in. It goes from .192 to .223.'),
    value('Registrar: 11 devices. At which address does the network begin?', '192.168.20.224', 'Right behind the cameras. A /28, from .224 to .239.'),
    value('And the line to the router?', '192.168.20.240', 'A /30: .240 to .243. After that 12 addresses are left.'),
    match('The first usable address belongs to the router. Which one is it?', { 'Computer lab': '192.168.20.1', Teachers: '192.168.20.129', Cameras: '192.168.20.193', Registrar: '192.168.20.225' }, 'Always the first after the network address. Whoever sees one of them knows at once: that is a router.'),
    pick('A camera has the address 192.168.20.230. What is wrong?', ['It is in the network of the registrar', 'Nothing', 'That is the broadcast', '230 is too big'], 'The cameras go from .193 to .222. Somebody has typed it in by hand.'),
    pick('The principal wants 60 more PCs in the lab. Does it fit?', ['No, 126 is the end. The lab needs a network of its own, for example 192.168.21.0/24', 'Yes, without a problem', 'Yes, if two PCs share an address', 'Only on weekends'], '161 devices. That is why one leaves room. And why one does not take everything from one /24, if there are 256 of them in the private range.'),
    pick('Last question. Who should be able to reach the registrar’s network?', ['Only the registrar, everything else is blocked at the router', 'Everybody, it is one school', 'The cameras', 'Only the computer lab'], 'That was the real reason for cutting. The rules for it are called access lists, and come in Advanced Networking.'),
  ),
];
