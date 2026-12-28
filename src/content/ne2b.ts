/** Advanced Networking, second half: loops, rules, NAT, VPN, Wi-Fi for many, watching, and networks that nobody can touch. */
import { bars } from './draw.ts';
import { channels, nat, queue, tree } from './toys/net.ts';
import { careful, cli, fillraw, graph, key, lab, lesson, list, match, note, one, order, pick, project, raw, said, sort, steps, table, value, type Maker } from './types.ts';

const root: Maker = (r) => {
  const p = one(r, [[32768, 24576, 32768], [4096, 24576, 8192], [32768, 32768, 28672], [32768, 32768, 32768]] as const);
  const mac = one(r, [['00:0a', '00:3c', '00:1f'], ['00:9e', '00:2b', '00:71'], ['00:44', '00:52', '00:08']] as const);
  const names = ['A', 'B', 'C'];
  const best = [0, 1, 2].sort((a, b) => p[a]! - p[b]! || mac[a]!.localeCompare(mac[b]!))[0]!;
  const tie = p.filter((x) => x === p[best]).length > 1;
  return pick('Which switch becomes the root of the spanning tree?', [`Switch ${names[best]}`, ...names.filter((_, i) => i !== best).map((n) => `Switch ${n}`), 'All three'], tie ? `The lowest priority is ${p[best]}, several have it. Then the smallest MAC address decides: ${mac[best]}.` : `The smallest priority wins: ${p[best]}. The MAC address does not matter then.`, raw('txt', names.map((n, i) => `${n}   priority ${String(p[i]).padEnd(6)}  MAC ${mac[i]}...`).join('\n')));
};
const RULES: [text: string, ok: boolean, fits: (d: { proto: string; ip: string; port: number }) => boolean][] = [
  ['permit tcp any host 10.0.5.9 eq 443', true, (d) => d.proto === 'tcp' && d.ip === '10.0.5.9' && d.port === 443],
  ['deny   ip any 10.0.5.0 0.0.0.255', false, (d) => d.ip.startsWith('10.0.5.')],
  ['permit tcp any any eq 80', true, (d) => d.proto === 'tcp' && d.port === 80],
];
const acl: Maker = (r) => {
  const d = one(r, [
    { proto: 'tcp', ip: '10.0.5.9', port: 443 },
    { proto: 'tcp', ip: '10.0.5.9', port: 80 },
    { proto: 'tcp', ip: '10.0.7.3', port: 80 },
    { proto: 'tcp', ip: '10.0.7.3', port: 22 },
    { proto: 'udp', ip: '10.0.7.3', port: 53 },
  ]);
  const hit = RULES.findIndex(([, , f]) => f(d));
  const said1 = (i: number) => (i < 0 ? 'Blocked, by the invisible last line' : `${RULES[i]![1] ? 'Let through' : 'Blocked'}, by line ${i + 1}`);
  return pick(`A packet: ${d.proto} to ${d.ip}, port ${d.port}. What happens to it?`, [said1(hit), ...[0, 1, 2, -1].filter((i) => i !== hit).map(said1)], `From top to bottom, the first line that fits decides. ${hit < 0 ? 'Nothing fits here, and at the end of every list stands an invisible “deny everything”.' : `That is line ${hit + 1}. What stands below it is not read anymore.`}`, raw('txt', RULES.map(([t], i) => `${i + 1}  ${t}`).join('\n')));
};
const seats: Maker = (r) => {
  const n = one(r, [90, 120, 150, 180, 240, 300]);
  const per = one(r, [30, 40, 50]);
  return value(`A hall for ${n} people, everybody has one device in the Wi-Fi. You plan ${per} devices per access point. How many access points do you need?`, Math.ceil(n / per), `${n} / ${per} = ${Math.round((n / per) * 10) / 10}, and always rounded up. And that is only one device each: most people have two.`);
};
const overhead: Maker = (r) => {
  const mbit = one(r, [100, 200, 500, 1000]);
  const tb = one(r, [1, 2, 4]);
  const h = Math.round(((tb * 8e6) / mbit / 3600) * 10) / 10;
  return value(`A backup of ${tb} TB goes over a line with ${mbit} Mbit/s, at full speed. How many hours does it take? One decimal.`, h, `${tb} TB = ${tb * 8} million megabits. Divided by ${mbit} is ${Math.round((tb * 8e6) / mbit)} seconds, about ${h} hours. This is why backups run at night.`);
};

const R1 = { kind: 'router', name: 'R1' } as const;
const SW = { kind: 'switch', name: 'SW1' } as const;
const OFFICE = 'enable\nconf t\ninterface gi0/0\nno shutdown\ninterface gi0/0.10\nencapsulation dot1Q 10\nip address 10.1.10.1 255.255.255.0\ninterface gi0/0.20\nencapsulation dot1Q 20\nip address 10.1.20.1 255.255.255.0\ninterface gi0/1\nip address 203.0.113.2 255.255.255.252\nno shutdown\nip route 0.0.0.0 0.0.0.0 203.0.113.1';

export const NE2B = [
  lesson(
    'Two cables, and no circle',
    'connect switches twice, without the network killing itself',
    [
      note(
        'The storm',
        'You want safety, so you connect two switches with **two** cables. Three seconds later the whole building is offline. What happened?',
        'A broadcast goes to all ports. Switch A sends it over both cables to B. B sends each of them back over the other one. And again. An Ethernet frame has no counter that runs out, so it turns **forever**, and it doubles. Within seconds all cables are full: a **broadcast storm**.',
        list('All lamps on the switch blink at the same time, like at Christmas', 'Nothing works anymore, not even in the farthest room', 'Pull out one cable of the circle, and it is over at once'),
        careful('A classic: somebody finds a loose network cable in a meeting room, and tidies up by plugging both ends into the wall.'),
      ),
      note(
        'Spanning tree',
        'The solution is from 1985. The switches talk to each other, find all circles, and switch off exactly enough ports that a **tree** remains. If a cable dies, a sleeping port wakes up.',
        tree,
        steps('They elect a **root**: the switch with the smallest priority. If equal, the smallest MAC address', 'Every other switch looks for its cheapest way to the root', 'What is left over, and would close a circle, is blocked'),
      ),
      pick('You never set anything. Which switch becomes the root, probably?', ['The oldest one, it has the smallest MAC address', 'The most expensive one', 'The one in the server room', 'The newest one'], 'All have the priority 32768, so the MAC decides, and old devices have small ones. So the whole traffic of the building may run through a dusty switch from 2009.'),
      note(
        'Decide it yourself',
        'The root should stand in the middle, and be strong. Set it, and set who follows if it dies. The priority is counted in steps of 4096.',
        raw('conf', `spanning-tree mode rapid-pvst
spanning-tree vlan 10 root primary
!  on the other one:
spanning-tree vlan 10 root secondary`),
        table(['Version', 'Finds a new way in'], ['old, 802.1D', '30 to 50 seconds'], ['**rapid**, 802.1w', 'about one second, mostly less']),
        'With **PVST**, each VLAN has its own tree. So VLAN 10 can take the left cable, and VLAN 20 the right one. Then none of them is lazy.',
      ),
      cli(
        'SW1 stands in the middle. Make it the root for VLAN 10, and use the fast version.',
        { ...SW, start: 'enable\nconf t\nvlan 10\nname Staff', goals: [['The mode is **rapid-pvst**', 'show running-config', '^spanning-tree mode rapid-pvst'], ['SW1 is the root for VLAN 10', 'show spanning-tree vlan 10', 'This bridge is the root']], way: 'enable\nconfigure terminal\nspanning-tree mode rapid-pvst\nspanning-tree vlan 10 root primary\nend\nshow spanning-tree vlan 10' },
        'root primary is a short form for a priority of 24576. You could also write the number.',
      ),
      note(
        'Ports for people',
        'Before a port opens, spanning tree listens for some seconds: is there a switch behind it? For a PC this is lost time, and sometimes DHCP gives up in the meantime.',
        raw('conf', `interface range fa0/1 - 8
 spanning-tree portfast
 spanning-tree bpduguard enable`),
        table(['Command', 'Says'], ['`portfast`', 'only a PC here, open at once'], ['`bpduguard`', 'and if I hear a switch here after all: close the port']),
        'The second one is the insurance for the first one. It also stops the man with the loose cable.',
      ),
      match('What helps?', { 'PCs wait 30 seconds for the network after they are switched on': 'portfast', 'Somebody brings his own switch from home': 'bpduguard', 'The old switch in the storage room is the root': 'root primary on the right one', 'After a cut cable, 40 seconds of silence': 'rapid-pvst' }, 'Four lines that belong onto every new switch.'),
      note(
        'Using both cables after all',
        'Spanning tree lets one of the two cables sleep. If you want both, tie them together into **one**: an **EtherChannel**. For the switch it is a single, thicker cable, so there is no circle.',
        raw('conf', `interface range gi0/1 - 2
 switchport mode trunk
 channel-group 1 mode active`),
        table(['Word', 'Is'], ['**LACP**', 'the standard with which both sides agree. mode `active`'], ['Port-channel 1', 'the new, logical port. From now on you configure this one']),
        'One single download still runs over only one of the cables. But many people together share all of them. And if one is cut, the others just go on.',
      ),
      value('An EtherChannel out of four cables with 1 gigabit each. One of them is cut. How many gigabits are left?', 3, 'And nobody has noticed anything. That is the beautiful part.'),
      cli(
        'Tie Fa0/7 and Fa0/8 together, as channel 1, with LACP. As a trunk.',
        { ...SW, goals: [['Both ports are in channel 1, with LACP', 'show etherchannel summary', '^1 +Po1 +LACP +Fa0/7 Fa0/8'], ['Both are trunks', 'show interfaces trunk', '^Fa0/7 +trunking[\\s\\S]*^Fa0/8 +trunking']], way: 'enable\nconfigure terminal\ninterface range fa0/7 - 8\nswitchport mode trunk\nchannel-group 1 mode active\nend\nshow etherchannel summary' },
        'All ports of a channel need the same settings: speed, mode, VLANs. Otherwise one of them stays outside.',
      ),
    ],
    ['A circle of switches ends in a broadcast storm.', 'Spanning tree blocks exactly enough ports, and wakes them up when needed.', 'The smallest priority is the root. Decide it yourself.', 'portfast plus bpduguard for ports of people.', 'EtherChannel makes one thick cable out of several.'],
    [root, root, pick('Why does a frame turn forever in a circle of switches?', ['It has no counter that runs out', 'The switches are too slow', 'It is encrypted', 'It looks for its receiver'], 'IP packets have a TTL, Ethernet frames do not.')],
  ),

  lesson(
    'Access lists: who may do what',
    'write rules for traffic, in the right order and at the right place',
    [
      note(
        'A guard with a list',
        'An **access control list**, ACL, is a list of rules at a port of the router. For each packet the guard goes through it **from top to bottom**. The first line that fits decides, and the rest is not read.',
        raw('conf', `ip access-list extended GUESTS
 permit udp any host 10.1.99.10 eq 53
 deny   ip any 10.0.0.0 0.255.255.255
 permit ip any any

interface gi0/0.20
 ip access-group GUESTS in`),
        'In words: guests may ask the DNS server. Apart from that, nothing in our own network. The rest of the world is allowed.',
        key('At the end of each list stands an invisible line: deny everything. A list with only deny lines blocks all.'),
      ),
      order('Guests may only go to the internet, and to the DNS server 10.1.99.10. Put the rules into the right order.', ['permit udp any host 10.1.99.10 eq 53', 'deny ip any 10.0.0.0 0.255.255.255', 'permit ip any any'], 'The exception comes before the rule. If the deny stood on top, DNS would already be dead.'),
      note(
        'One rule, piece by piece',
        raw('txt', `permit tcp 10.1.10.0 0.0.0.255 any eq 443
|      |   |                    |   |
what   how from                 to  port`),
        table(['Piece', 'Can be'], ['how', '`ip` for everything, `tcp`, `udp`, `icmp` for ping'], ['from, to', '`any`, `host 10.1.1.5`, or a network with a **wildcard**'], ['port', '`eq 443`. It is the port of the **destination**']),
        table(['Port', 'Is'], ['22', 'SSH'], ['53', 'DNS'], ['80, 443', 'websites'], ['3389', 'remote desktop'], ['445', 'Windows shares']),
      ),
      fillraw('The accounting PC 10.1.10.7 may open the website of the server 10.1.99.20. Nothing else may be opened there.', 'conf', `ip access-list extended SERVER
 permit [[tcp|udp|icmp]] host 10.1.10.7 host 10.1.99.20 eq [[443|53|22]]
 [[deny|permit]] ip any host 10.1.99.20
 permit ip any any`, 'Websites are TCP. First the one exception, then close the door to the server, then allow the rest of the network.'),
      cli(
        'Guests are in VLAN 20, staff in VLAN 10. Guests must not get into the staff network, but may do everything else. The list is called GUESTS.',
        { ...R1, start: OFFICE, goals: [['A guest does **not** reach the PC 10.1.10.5', 'packet in Gi0/0.20 tcp 10.1.20.8 10.1.10.5 445', '^deny'], ['A guest does open websites on the internet', 'packet in Gi0/0.20 tcp 10.1.20.8 198.51.100.7 443', '^permit$'], ['The list hangs on Gi0/0.20, inwards', 'show running-config', 'interface GigabitEthernet0/0\\.20[\\s\\S]*? ip access-group GUESTS in']], way: 'enable\nconfigure terminal\nip access-list extended GUESTS\ndeny ip any 10.1.10.0 0.0.0.255\npermit ip any any\ninterface gi0/0.20\nip access-group GUESTS in\nend\nshow access-lists' },
        'If you forget `permit ip any any`, the guests have no internet at all, and stand at the reception desk.',
      ),
      note(
        'In or out, here or there?',
        list('**in**: checked when the packet comes **into** the router. **out**: when it leaves', 'Look from the router, not from the PC. What guests send comes **in** on the port of the guests', 'Block as **early** as possible, close to the source. Why carry a packet through the whole building, just to throw it away?', 'One list per port and direction'),
        graph([['g', 'Guests', 0, 0, 'red'], ['r', 'Router', 0, 1, 'gold'], ['s', 'Staff', 0, 2, 'blue']], [['g', 'r', 'here: in'], ['r', 's', 'too late: out']]),
      ),
      pick('Guests should not reach the staff. Where do you put the list?', ['On the port of the guests, in', 'On the port of the guests, out', 'On the port of the internet, in', 'On every port, in both directions'], 'As close as possible to those who are restricted.'),
      note(
        'And the way back?',
        'You block everything from the internet inwards. Then the staff opens a website. The answer comes from the internet inwards … and is blocked, too.',
        'A plain list has no memory. A **stateful firewall** has one: it remembers who has asked, and lets the answers in. That is why today there is a real firewall at the border to the internet, and lists are used inside.',
        table(['', 'Access list', 'Firewall'], ['Memory', 'none', 'knows open connections'], ['Sees', 'addresses and ports', 'also: which app, which user'], ['Where', 'between VLANs, on switches', 'at the border']),
      ),
      cli(
        'Only the PC of the admin, 10.1.10.50, may use SSH (port 22) to the switch 10.1.10.2 … and somebody has put the lines into the wrong order. Look at the list, and repair it.',
        { ...R1, start: 'enable\nconf t\ninterface gi0/0\nip address 10.1.10.1 255.255.255.0\nno shutdown\nip access-list extended ADMIN\ndeny tcp any host 10.1.10.2 eq 22\npermit tcp host 10.1.10.50 host 10.1.10.2 eq 22\npermit ip any any\ninterface gi0/0\nip access-group ADMIN in', goals: [['10.1.10.50 gets through to port 22', 'packet in Gi0/0 tcp 10.1.10.50 10.1.10.2 22', '^permit$'], ['10.1.10.51 still does not', 'show running-config', 'host 10\\.1\\.10\\.50 host 10\\.1\\.10\\.2 eq 22\\n deny tcp any host 10\\.1\\.10\\.2 eq 22']], way: 'enable\nshow access-lists\nconfigure terminal\nip access-list extended ADMIN\nno 20\n5 permit tcp host 10.1.10.50 host 10.1.10.2 eq 22\nend\nshow access-lists' },
        'The lines are numbered 10, 20, 30, so that there is room in between. You take out number 20, and write it again as number 5.',
      ),
      note(
        'Before you press Enter',
        steps('Write the list in an editor first, and read it aloud', 'Is the exception **above** the rule?', 'Is there a permit at the end, if the rest should be allowed?', 'Will **I** still get in afterwards?', '`reload in 10`, then apply it'),
        'And write down **why** a rule exists: `remark cashier needs bank, ticket 412`. In two years nobody will know it, and nobody will dare to delete it.',
      ),
    ],
    ['From top to bottom, the first line that fits decides.', 'At the end stands an invisible deny for everything.', 'Exceptions above, rules below.', 'As close to the source as possible, on the port where the packet comes in.', 'A list has no memory, a stateful firewall has.'],
    [acl, acl, pick('An access list has a single line: `deny tcp any any eq 23`. What still works on this port?', ['Nothing at all', 'Everything except for Telnet', 'Only Telnet', 'Only ping'], 'The invisible last line blocks the rest. A permit ip any any was forgotten.')],
  ),

  lesson(
    'NAT: a thousand people, one address',
    'explain how private addresses get to the internet, and open exactly one door inwards',
    [
      note(
        'There are not enough addresses',
        'IPv4 has 4.3 billion addresses, and the world has more devices than that. So everybody uses the same **private** ones inside, and the router exchanges them at the border.',
        table(['Private range', 'Size'], ['10.0.0.0/8', '16.7 million'], ['172.16.0.0/12', '1 million'], ['192.168.0.0/16', '65,536']),
        nat,
        'The trick is the **port**: the router gives each connection another one, and remembers it. That is **PAT**, and Cisco calls it **overload**. More than 60,000 connections fit on one address.',
      ),
      order('Ben opens a website from 192.168.1.11. What does the router do?', ['Takes the packet, and looks at sender and port', 'Writes a line into the table', 'Replaces the sender by the public address and a new port', 'The answer comes back to this port', 'Looks into the table, and passes it on to Ben'], 'The website only ever sees the public address. If somebody of you is banned there, all of you are.'),
      note(
        'In the command line',
        raw('conf', `access-list 1 permit 10.1.0.0 0.0.255.255

interface gi0/0
 ip nat inside
interface gi0/1
 ip nat outside

ip nat inside source list 1 interface gi0/1 overload`),
        table(['Piece', 'Says'], ['`access-list 1`', '**who** may be translated'], ['inside, outside', 'which side is home, and which is the world'], ['`overload`', 'all of them share one address, with ports']),
      ),
      cli(
        'The office 10.1.0.0/16 shall go to the internet, with the address of Gi0/1. Inside are Gi0/0.10 and Gi0/0.20.',
        { ...R1, start: OFFICE, goals: [['List 1 allows the whole **10.1.0.0/16**', 'show access-lists', 'permit 10\\.1\\.0\\.0 0\\.0\\.255\\.255'], ['Both subinterfaces are inside', 'show running-config', 'GigabitEthernet0/0\\.10[\\s\\S]*? ip nat inside[\\s\\S]*?GigabitEthernet0/0\\.20[\\s\\S]*? ip nat inside'], ['Gi0/1 is outside', 'show running-config', 'interface GigabitEthernet0/1\\n ip address [\\d. ]+\\n ip nat outside'], ['List 1 is translated to Gi0/1, with overload', 'show running-config', 'ip nat inside source list 1 interface GigabitEthernet0/1 overload']], way: 'enable\nconfigure terminal\naccess-list 1 permit 10.1.0.0 0.0.255.255\ninterface gi0/0.10\nip nat inside\ninterface gi0/0.20\nip nat inside\ninterface gi0/1\nip nat outside\nip nat inside source list 1 interface gi0/1 overload\nend' },
        'Four parts: who, where from, where to, and how. If one is missing, nothing happens, and no error is shown.',
      ),
      note(
        'A door inwards',
        'From outside nobody gets in, because there is no line in the table. If you run a web server at home, you write this line yourself: **port forwarding**.',
        raw('conf', `ip nat inside source static tcp 10.1.99.20 443
                          203.0.113.2 443`),
        '“Whatever comes to port 443 of the public address goes to 10.1.99.20.” It is one long line, only broken here.',
        careful('Never forward remote desktop (3389), databases or cameras. Robots search the whole internet for open ports all day long. An open 3389 is found within hours. Take a VPN, that is the next class.'),
      ),
      pick('Your friend wants to look at his camera at home from the office. What do you advise?', ['A VPN into his home network', 'Forward the port of the camera, with the password “admin”', 'Forward all ports, then it works for sure', 'Give the camera a public address'], 'The first ones who find the camera are never friends.'),
      note(
        'NAT twice: the provider does it, too',
        'Many providers in the Philippines have run out of addresses. They put **you** behind a NAT as well: **CGNAT**. You see it when the address of your router begins with 100.64 to 100.127, and a website shows you another one.',
        list('Surfing works, port forwarding does **not**: the door of the provider is closed', 'Online games complain about “strict NAT”', 'Ways out: IPv6, a public address for a fee, or a tunnel that is built from the inside to the outside'),
        'With **IPv6** there are enough addresses for every grain of sand, and nobody needs NAT. But then you need a real firewall, because all devices can be reached.',
      ),
      sort('NAT and security: what is true?', { True: ['From outside, nobody reaches a PC without a line in the table', 'A PC that calls outside by itself is not stopped by NAT'], 'Not true': ['With NAT, a firewall is not needed', 'NAT encrypts the traffic'] }, 'A virus that is already inside calls home. For NAT, that is just another person who surfs.'),
      value('A router has the address 100.72.4.9 on the side of the internet. How is this kind of NAT called? The short form.', ['CGNAT', 'CG-NAT', 'Carrier grade NAT', 'Carrier-grade NAT'], 'Carrier-grade NAT: the provider shares one address among many customers.'),
    ],
    ['Private inside, public outside, and the router translates.', 'With overload, ports tell the connections apart.', 'Who, inside, outside, how: four parts.', 'Port forwarding opens a door. Never for remote desktop or cameras.', 'NAT is no firewall, and it does not encrypt.'],
    [pick('Which of these is a private address?', ['172.20.4.1', '172.40.4.1', '11.0.0.1', '193.168.1.1'], '172.16 to 172.31 are private. 172.40 is not, and 193.168 is a typing mistake that belongs to somebody.'), pick('How does the router know which answer belongs to whom?', ['By the port, it has written it into its table', 'By the name of the PC', 'By the size', 'It sends it to all'], 'That is what PAT means: port address translation.')],
  ),

  lesson(
    'VPN: a tunnel through the wild',
    'connect a branch or a laptop safely, and know what a VPN from the ad can not do',
    [
      note(
        'A letter in a letter',
        'A packet with private addresses cannot travel through the internet. So you put it into **another** packet, encrypt it, and write public addresses on the outside. At the other end it is unpacked.',
        raw('txt', `outside  203.0.113.2 -> 198.51.100.9
  +------------------------------+
  | encrypted:                   |
  | 10.1.10.5 -> 10.2.10.8       |
  | "Here are the salaries"      |
  +------------------------------+`),
        'Whoever listens on the way sees: Manila talks to Cebu, this much. But not what, and not who.',
        table(['VPN gives you', 'By'], ['nobody can read it', 'encryption'], ['nobody can change it', 'a checksum with a key'], ['you know who is on the other side', 'certificates or keys']),
      ),
      note(
        'Two kinds',
        graph([['m', 'Office Manila', 0, 0, 'blue'], ['i', 'Internet', 1, 0, 'round'], ['c', 'Branch Cebu', 2, 0, 'blue'], ['l', 'Ana’s laptop---in a café', 1, 1, 'gold']], [['m', 'i', '', 'both'], ['i', 'c', '', 'both'], ['l', 'i', '', 'both']]),
        table(['Kind', 'Who builds the tunnel', 'Notices'], ['**Site to site**', 'the two routers, all day long', 'nobody. The branch is simply there'], ['**Remote access**', 'a program on the laptop', 'the user, she has to sign in']),
      ),
      sort('Which kind?', { 'Site to site': ['The branch in Davao uses the printer server in Manila', 'Two hospitals share a system'], 'Remote access': ['A programmer works from home', 'The boss needs a file at the airport'] }, 'Networks among each other: site to site. One person: remote access.'),
      note(
        'The big three',
        table(['Name', 'Good to know'], ['**IPsec** with IKEv2', 'the standard between routers. Every vendor can do it. UDP 500 and 4500'], ['**WireGuard**', 'small, fast, modern. A few lines are enough. UDP 51820'], ['**TLS VPN**, OpenVPN', 'looks like a website, port 443. Gets through hotel Wi-Fi']),
        'This is the whole configuration of a laptop with WireGuard:',
        raw('conf', `[Interface]
PrivateKey = (never leaves this laptop)
Address = 10.99.0.5/32

[Peer]
PublicKey = (of the office)
Endpoint = vpn.office.example:51820
AllowedIPs = 10.0.0.0/8
PersistentKeepalive = 25`, { file: 'wg0.conf' }),
        'No user name, no password: whoever has the private key is Ana. So if the laptop is stolen, delete her public key on the server at once.',
      ),
      pick('Look at the line `AllowedIPs = 10.0.0.0/8`. What goes through the tunnel?', ['Only what is meant for the office', 'Everything, also videos', 'Only port 10', 'Nothing until 10 o’clock'], 'This is called split tunnel. With 0.0.0.0/0, all traffic would go over the office.'),
      note(
        'Everything, or only the office?',
        table(['', 'Split tunnel', 'Full tunnel'], ['Goes through the office', 'only 10.x', 'everything'], ['Line of the office', 'relaxed', 'full of videos'], ['Protection in a café', 'only for work', 'for everything'], ['Good for', 'normal days', 'very sensitive work, foreign countries']),
        'And a VPN is no free pass. Whoever comes in through the tunnel must not see the **whole** network. Also here: only what this person needs, and a second factor at the sign-in.',
      ),
      note(
        'And the VPN from the advertisement?',
        'You pay a company, and your traffic comes out at their place, in another country. What does that really do?',
        table(['It says', 'True?'], ['The café owner cannot see which sites you open', 'yes'], ['Websites see another address', 'yes'], ['You are anonymous', 'no. You are still signed in to Facebook'], ['It protects you from viruses', 'no'], ['Nobody sees what you do', 'no. Now the VPN company sees it, instead of your provider']),
        'You do not remove the one who watches. You **choose** another one. A free VPN has to earn its money somehow, too.',
      ),
      pick('A classmate uses a free VPN to log in to online banking, “because it is safer”. What do you say?', ['The bank already encrypts. Now an unknown company stands in the middle, too', 'Good idea', 'Only good with two VPNs', 'Banks do not work without a VPN'], 'https protects the content anyway. The tunnel adds nothing here, except for one more stranger.'),
      match('What is it?', { AllowedIPs: 'What goes into the tunnel', Endpoint: 'Where the other side can be reached', PrivateKey: 'What nobody else may ever get', PersistentKeepalive: 'A small hello, so that the NAT does not forget the line' }, 'The last one is needed because the NAT table forgets silent connections after a minute or so.'),
    ],
    ['A VPN packs a private packet into an encrypted public one.', 'Site to site connects networks, remote access connects persons.', 'IPsec between routers, WireGuard for nearly everything else.', 'Split tunnel: only the office goes through it.', 'A bought VPN moves the trust, it does not remove it.'],
    [pick('Which protocol is typically spoken between two office routers of different makers?', ['IPsec', 'Telnet', 'DHCP', 'OSPF without anything'], 'It is a standard since the nineties, and all of them know it.'), pick('A laptop with WireGuard is stolen. What do you do first?', ['Delete its public key on the server', 'Change the address of the office', 'Buy a new laptop', 'Switch the internet off'], 'Then the private key on it opens nothing anymore.')],
  ),

  lesson(
    'Wi-Fi for three hundred people',
    'plan wireless for a school: how many boxes, which channels, who may enter',
    [
      note(
        'The air belongs to everybody',
        'In a cable each one has a lane of his own. In the air, **one** talks and all others are silent. A router from home with forty phones is like one microphone for forty people.',
        'So it is not about how **far** the radio reaches, but how **many** people have to share it.',
        bars([['5', 60], ['15', 20], ['30', 10], ['60', 5]], { unit: ' M', cap: 'One access point with really 300 Mbit/s: this is left for each one of 5, 15, 30 or 60 people, if all load at once' }),
        'Plan with 30 to 50 devices for each access point in a classroom, and remember: a phone, a laptop and a watch are three.',
      ),
      value('The auditorium has 240 seats, and you plan 40 devices for each access point. How many access points do you need?', 6, '240 / 40 = 6. And if everybody brings a phone and a laptop, 12.'),
      note(
        'Channels',
        'Neighboring access points have to use different channels. On 2.4 GHz, only three do not touch each other: **1, 6 and 11**.',
        channels,
        table(['Band', 'Channels', 'Is'], ['2.4 GHz', '3', 'far reaching, full, disturbed by microwaves'], ['5 GHz', 'about 20', 'fast, stops at a concrete wall'], ['6 GHz', 'many more', 'very fast, only for new devices, only in the room']),
        'In a full house, the short range is a **gift**: the next room can use the same channel again. So professionals turn the power **down**, not up.',
      ),
      pick('In the library the Wi-Fi is slow. The boss says: “Then turn the power up!” What happens?', ['It gets worse: more access points disturb each other, and phones cannot shout back that loudly', 'It gets twice as fast', 'Nothing changes', 'It only gets better on Sundays'], 'The phone has a small battery, and hears you well. But you do not hear the phone. More boxes with less power is the way.'),
      note(
        'One network, many boxes',
        'All access points send the same name, and hang on a **controller**. It gives them channels and power, and sees where it is too full.',
        'When you walk through the building, your phone changes from one box to the next: **roaming**. The phone decides that, not the network. Some stick to the old one until the last bar. The standards 802.11k, v and r help it to change quickly, so that a call survives the stairs.',
        table(['Name', 'VLAN', 'Who'], ['Campus', '10', 'staff and students, with their own account'], ['Guests', '20', 'only internet, ends at midnight'], ['Things', '30', 'printers, projectors, hidden']),
        'The cable to each access point is therefore a **trunk**. And not more than three or four names: each one costs air time, ten times per second.',
      ),
      note(
        'One password for all?',
        table(['Way', 'Good', 'Bad'], ['One password (PSK)', 'simple', 'stands on Facebook tomorrow. If one person leaves, all have to change it'], ['**802.1X**, WPA3-Enterprise', 'everyone with his own account. Leaves? Lock one account', 'needs a RADIUS server'], ['Portal in the browser', 'terms, time limits', 'encrypts nothing']),
        'With 802.1X, the access point asks a **RADIUS** server: may she come in, and into which VLAN? The same works for sockets in the wall.',
        careful('An attacker can open a Wi-Fi with the same name. If the laptop does not check the **certificate** of the server, it hands over the password. So never tap on “Connect anyway”.'),
      ),
      order('A student connects to the Wi-Fi “Campus” with 802.1X.', ['The phone asks the access point to let it in', 'The access point passes the question on to the RADIUS server', 'The phone checks the certificate of the server', 'The phone sends name and password, encrypted', 'The server says yes, and names the VLAN', 'The phone gets an address over DHCP'], 'The access point itself never sees the password.'),
      sort('Where do you hang the access point?', { Good: ['Under the ceiling, in the classroom', 'Several, with little power'], Bad: ['In the metal cabinet with the switches', 'One big one in the hallway for ten rooms', 'Behind the aquarium'] }, 'Metal and water eat radio waves. And people are mostly water: a full hall is another one than an empty hall.'),
      note(
        'Walk through it',
        'Before you drill, do a **site survey**: put one access point on a ladder, walk around with a laptop, and measure. After building it, once more, with people in it.',
        table(['Signal', 'Is'], ['−50 dBm', 'very good'], ['−67 dBm', 'the limit for calls and video'], ['−75 dBm', 'the bars are there, but no fun'], ['−85 dBm', 'gone']),
        'The numbers are negative. Closer to zero is better. Every 3 dB less means **half** of the power.',
      ),
      value('The signal falls from −61 dBm to −67 dBm behind a wall. How much of the power is left, in percent?', 25, '6 dB less: half of it, and half again. A quarter is left.'),
    ],
    ['In the air one talks at a time: count people, not meters.', '2.4 GHz: channels 1, 6, 11. 5 and 6 GHz have many more.', 'More boxes with less power.', 'A name for each group, each one in its own VLAN, and not more than four.', '802.1X: everyone with his own account, checked by RADIUS.'],
    [seats, seats, pick('Which channels do you use on 2.4 GHz?', ['1, 6, 11', '1, 2, 3', '5, 10, 15', 'All of them'], 'The others overlap, and that is worse than sharing one.')],
  ),

  lesson(
    'Watching, and who goes first',
    'notice a problem before the phone rings, and keep calls clear on a full line',
    [
      note(
        'You cannot see a network',
        'If you only find out from angry colleagues that something is broken, you are too late. So let the devices **report**.',
        table(['Tool', 'Answers', 'How'], ['Ping', 'is it alive?', 'every minute, from a server'], ['**SNMP**', 'how full is the port, how hot is it?', 'the server asks. UDP 161'], ['**Syslog**', 'what happened?', 'the device sends lines. UDP 514'], ['**NetFlow**', 'who talks to whom, and how much?', 'the router sends lists'], ['**NTP**', 'what time is it?', 'all clocks equal']),
        'NTP looks unimportant. But if every device has another time, you will never find out what came first.',
      ),
      match('Which tool gives the answer?', { 'Who has downloaded 400 GB since yesterday?': 'NetFlow', 'Why did the switch restart at 02:14?': 'Syslog', 'Is the port to the internet full every day at ten?': 'SNMP', 'Does the router in Cebu still live?': 'Ping' }, 'Programs that collect all this: Zabbix, LibreNMS, Grafana with Prometheus. All of them are free.'),
      note(
        'Know what is normal',
        '“The line is 70% full.” Is that bad? You only know if you know how it is on other days. This is called a **baseline**: a few weeks of normal life.',
        bars([['6', 4], ['8', 35], ['10', 72], ['12', 41], ['14', 68], ['16', 55], ['18', 12], ['2', 81]], { unit: '%', mark: [7], h: 96, cap: 'How full the line is, by hour. Something happens at two in the morning' }),
        'Backup? Update? Or somebody who carries your data out? Look at once. Set alarms on what is **unusual**, not on every number. An alarm that rings every day is heard by nobody.',
      ),
      pick('Every night the monitoring sends 300 e-mails. Last night it sent 301. What happened?', ['Nobody has read the one that mattered', 'Everything is fine', 'The mail server is broken', '301 is a good number'], 'Only wake people for things that they have to do now. The rest goes into a report for the morning.'),
      note(
        'The three enemies of a call',
        table(['Enemy', 'Is', 'A call needs'], ['**Delay**', 'how long a packet travels', 'less than 150 ms'], ['**Jitter**', 'how uneven they arrive', 'less than 30 ms'], ['**Loss**', 'how many never arrive', 'less than 1%']),
        'A download does not care. It asks again for what was lost, and nobody notices. A word in a phone call cannot be asked for again.',
        queue,
        '**QoS** means quality of service: not everybody is equal. It makes nothing faster. It only decides **who waits**.',
      ),
      sort('Who may go first?', { 'To the front': ['A phone call', 'A video conference'], Normal: ['Websites', 'The order system'], 'To the back': ['Windows updates', 'The backup'] }, 'Small and urgent to the front, big and patient to the back. As at the cashier with one item.'),
      note(
        'Marking and queues',
        steps('**Mark**: at the edge, each packet gets a number, its class. A phone marks itself with **EF**, that is 46', '**Trust**: the switch believes the phone, but not the PC. Otherwise every gamer would mark himself as a phone call', '**Queue**: where it gets tight, the packets wait in different lines. Voice first, but with a limit, so that the others do not starve'),
        'QoS only works in **your** network. On the internet nobody looks at your marks. So put it where you have the narrow place in your hands: at your own router, in the direction of the internet.',
      ),
      pick('The line to the internet is never fuller than 20%. Calls still stutter. Does QoS help?', ['No. Nobody has to wait there, so the reason lies somewhere else', 'Yes, always', 'Only with a new phone', 'Yes, if you mark everything as urgent'], 'Look at the Wi-Fi first. And if everything is urgent, nothing is.'),
    ],
    ['Ping, SNMP, syslog, NetFlow, and the same time for all.', 'Without a baseline, no number means anything.', 'Alarms only for what somebody has to do now.', 'Calls: under 150 ms delay, 30 ms jitter, 1% loss.', 'QoS makes nothing faster, it decides who waits.'],
    [overhead, pick('What is jitter?', ['Packets arrive at uneven intervals', 'Packets are lost', 'The signal is weak', 'The line is encrypted'], 'The voice wobbles, or the phone needs a big buffer, and then the delay grows.'), pick('Which port does syslog use?', ['UDP 514', 'TCP 22', 'UDP 53', 'TCP 443'], 'And SNMP uses UDP 161.')],
  ),

  lesson(
    'Networks in the cloud',
    'build a network that exists only as text, and protect a database in it',
    [
      note(
        'The same ideas, without a screwdriver',
        'At a cloud provider you do not get a cable. You get a network made by software: a **VPC**, virtual private cloud. Everything that you have learned comes back under a new name.',
        table(['You know it as', 'In the cloud'], ['the whole office network', 'VPC, like `10.20.0.0/16`'], ['VLAN', 'subnet'], ['router', 'route table'], ['access list on a port', 'network ACL'], ['firewall on the PC', '**security group**'], ['NAT on the router', 'NAT gateway'], ['line to the provider', 'internet gateway']),
      ),
      match('What is what?', { 'Security group': 'Rules that hang on a single server', 'Route table': 'Decides whether a subnet can reach the internet', 'NAT gateway': 'Inside may go out, outside does not get in', VPC: 'Your own fenced area' }, 'The names are those of AWS. At Azure and Google they are a bit different, the ideas are the same.'),
      note(
        'Public and private subnets',
        graph([['i', 'Internet', 1, 0, 'round'], ['l', 'Load balancer---public', 1, 1, 'gold'], ['w1', 'Web 1---private', 0, 2, 'blue'], ['w2', 'Web 2---private', 2, 2, 'blue'], ['d', 'Database', 1, 3, 'db']], [['i', 'l', 'only 443'], ['l', 'w1'], ['l', 'w2'], ['w1', 'd'], ['w2', 'd']]),
        'A subnet is **public** if its route table has a way to the internet gateway. Only the load balancer stands there. The web servers and the database live in **private** subnets: from outside there is no way at all.',
        'Web 1 and web 2 stand in different **availability zones**: different buildings, with their own electricity. The old question once more: and if this one dies?',
      ),
      sort('Public or private subnet?', { Public: ['The load balancer', 'The NAT gateway'], Private: ['The database', 'The web servers behind the load balancer', 'The server that calculates the salaries'] }, 'If in doubt, private. You can always open something later. Closing it after a leak is not worth much.'),
      note(
        'Security groups have a memory',
        table(['', 'Security group', 'Network ACL'], ['Hangs on', 'a server', 'a subnet'], ['Memory', 'yes: answers come back by themselves', 'no: write both directions'], ['Rules', 'only allow', 'allow and deny, in order'], ['Use it for', 'nearly everything', 'a second wall']),
        'And the best part: as source you can name **another group** instead of an address.',
        raw('txt', `group "web"
  allow 443 from group "balancer"

group "database"
  allow 5432 from group "web"`),
        'If ten more web servers start tonight, they are simply in the group. No address has to be typed anywhere.',
      ),
      pick('Somebody opens port 5432 of the database for `0.0.0.0/0`, “only for a quick test”. What does that mean?', ['The whole internet may knock at the database', 'Nobody may enter', 'Only this subnet', 'It is valid for one hour'], '0.0.0.0/0 is everybody. Such quick tests are in the newspaper every year, with the number of stolen customers behind them.'),
      note(
        'The network as a file',
        'In the cloud you do not click a network together. You **write** it, put it into Git, and a program builds it: **infrastructure as code**. This is Terraform:',
        raw('conf', `resource "aws_vpc" "shop" {
  cidr_block = "10.20.0.0/16"
}

resource "aws_subnet" "web_a" {
  vpc_id            = aws_vpc.shop.id
  cidr_block        = "10.20.1.0/24"
  availability_zone = "ap-southeast-1a"
}`, { file: 'network.tf' }),
        list('Somebody reads it before it is built, like any other code', 'The test network is an exact copy of the real one', 'After a disaster you build it again in ten minutes', 'Git knows who has opened the port, and when'),
        'It is the change log that writes itself.',
      ),
      value('A VPC has 10.20.0.0/16. How many subnets with /24 fit in?', 256, '24 − 16 = 8 bits, 2 to the power of 8 is 256. The math has not changed since Basic Networking.'),
      note(
        'What it costs',
        'Two surprises on the first bill:',
        table(['Costs money', 'So'], ['data **out** of the cloud, per gigabyte', 'put pictures into a CDN, close to the people'], ['a NAT gateway, per hour, also if nobody uses it', 'one for the test network is enough'], ['traffic between zones', 'let things that talk a lot stand together'], ['a public IPv4 address', 'give back what you do not need']),
        'And the way there: from the office you build a VPN to the VPC, site to site. For the PC of the accountant, the server in Singapore is then only a few milliseconds farther than the one in the cellar.',
      ),
      pick('The office has 10.20.0.0/16, and the new VPC also has 10.20.0.0/16. You want to connect both. What is the problem?', ['The addresses overlap, so no router knows which side is meant', 'None, equal networks fit well', 'It gets too expensive', 'The cloud does not speak IPv4'], 'Plan the ranges of all places **before** you build. Changing addresses afterwards is the most boring work in the world.'),
    ],
    ['VPC, subnet, route table: the old ideas with new names.', 'Only the load balancer is public. Databases never.', 'Security groups have a memory, and know other groups by name.', 'Write the network as code, and put it into Git.', 'Ranges must not overlap if you ever want to connect them.'],
    [pick('What makes a subnet public?', ['A route to the internet gateway', 'Its name', 'A small mask', 'A database in it'], 'Without this line in the route table, nobody gets in or out.'), pick('Which rule is dangerous?', ['Port 22 open for 0.0.0.0/0', 'Port 443 open for the load balancer', 'Port 5432 open for the group web', 'No rule at all'], 'SSH for the whole world. Take a VPN, or only your own address.')],
  ),

  lab(
    'The cable is cut',
    'Monday, 9:02. An excavator, a storm, and three things that go wrong at the same time.',
    note(
      'The phone rings',
      said('**Reception:** “Nothing works!”\n**Accounting:** “My program works, but there is no internet.”\n**Cebu:** “Everything is slow since nine.”'),
      'Stay calm. “Nothing works” is no diagnosis. Collect first: **who** has the problem, **since when**, and **what** still works?',
    ),
    pick('Accounting reaches the server inside, but no website. What is certainly fine?', ['Their cable, their switch, their VLAN and their gateway', 'The line to the provider', 'The DNS server outside', 'Nothing'], 'What works tells you more than what does not. The mistake lies behind the gateway.'),
    order('How do you look for it, from near to far?', ['Ping your own gateway, 10.1.10.1', 'Ping the router of the provider, 203.0.113.1', 'Ping 1.1.1.1', 'Open a website by its name'], 'The first one that fails shows the place. If only the last one fails, it is DNS.'),
    cli(
      'On the router: the default route points to the provider whose fiber was cut. The second provider is on Gi0/2, with 198.51.100.1. Bring the office back online.',
      { ...R1, ports: ['Gi0/0', 'Gi0/1', 'Gi0/2'], start: 'enable\nconf t\ninterface gi0/0\nip address 10.1.10.1 255.255.255.0\nno shutdown\ninterface gi0/1\nip address 203.0.113.2 255.255.255.252\nno shutdown\nshutdown\ninterface gi0/2\nip address 198.51.100.2 255.255.255.252\nip route 0.0.0.0 0.0.0.0 203.0.113.1', hosts: ['198.51.100.1', '1.1.1.1'], goals: [['Gi0/2 is on', 'show ip interface brief', '^Gi0/2 .*up +up'], ['There is a default route over **198.51.100.1**', 'show ip route', '^S\\* +0\\.0\\.0\\.0/0 .* via 198\\.51\\.100\\.1'], ['1.1.1.1 answers', 'ping 1.1.1.1', '100 percent']], way: 'enable\nshow ip interface brief\nshow ip route\nconfigure terminal\ninterface gi0/2\nno shutdown\nexit\nip route 0.0.0.0 0.0.0.0 198.51.100.1\nend\nping 1.1.1.1' },
      'Next time it should happen by itself: a second default route with the distance 200, that sleeps until the first one is gone.',
    ),
    pick('The office is back online, over the second provider. But the web server, which is reached from outside, is still gone. Why?', ['Its name in the DNS still points to the address of the first provider', 'Web servers need fiber', 'The access list has expired', 'The browser has to be restarted'], 'Outside, 203.0.113.2 is still written in the phone book. That is why the TTL of important names is kept short.'),
    note(
      'Now Cebu',
      'The direct line between Manila and Cebu is cut, too. OSPF has found a detour over Davao. It works, but this line is thin, and everything runs over it.',
      graph([['m', 'Manila', 0, 0, 'blue'], ['c', 'Cebu', 2, 0, 'blue'], ['d', 'Davao', 1, 1, 'gold']], [['m', 'c', '', 'dash'], ['m', 'd', '', 'none'], ['d', 'c', '', 'none']], 'Dashed: cut. 1000 Mbit/s before, 50 over Davao'),
    ),
    pick('The thin line is full. What helps right now, in one minute?', ['Stop the backup that is running in the middle of the day', 'Reboot all routers', 'Order a new line', 'Switch OSPF off'], 'Then calls first, with QoS. A new line comes in six weeks.'),
    value('Over Davao there are 50 Mbit/s. The backup has 90 GB. How many hours would it need, alone? (90 GB are 720,000 megabits.)', 4, '720,000 / 50 = 14,400 seconds = 4 hours. No wonder.'),
    pick('10:40. Everything runs. The boss asks: “Was it our fault?” What do you write into the report?', ['What happened when, why it hit us so hard, and what we change until when', 'The excavator was it', 'The name of the colleague who forgot the second route', 'That it will never happen again'], 'The excavator did cut the fiber. But that the second provider was switched off for months, that was us. A report without blame, with dates and names for the repairs.'),
    sort('What do you change this week?', { 'Do it': ['A sleeping second default route', 'An alarm if Gi0/2 is down', 'Unplug the first provider once every quarter, on purpose'], 'Does not help': ['A sign for excavators', 'Restarting the router every night'] }, 'A spare wheel that nobody has ever tried is a decoration.'),
  ),

  project(
    'A network for two branches',
    'A dental clinic with a main house in Quezon City and a branch in Laguna. You plan it, and you defend it.',
    note(
      'The order',
      said('We are 25 people in QC and 8 in Laguna. The patient records are on a server here. Laguna has to work with it. The X-ray pictures are big. Patients sit in the waiting room and want Wi-Fi. We were offline for a whole day in July, never again please. Budget is not unlimited.'),
      'Read it twice, and underline: who, what, how big, what must never fail?',
    ),
    sort('What must, what should, what would be nice?', { Must: ['Laguna reaches the patient records', 'Guests do not see any patient data', 'One dead line does not stop the clinic'], 'Can wait': ['Wi-Fi 7 everywhere', 'Fiber to every desk'] }, 'Health data are sensitive personal information in the Data Privacy Act. For them, the separation is not a nice idea but a duty.'),
    match('An address plan: building, purpose, device. Which network gets what?', { 'Staff in QC': '10.1.10.0/24', 'Guests in QC': '10.1.20.0/24', 'X-ray and devices in QC': '10.1.30.0/24', 'Staff in Laguna': '10.2.10.0/24' }, 'The second number is the building, the third the purpose. In Laguna, guests would get 10.2.20.0/24.'),
    pick('How do the two houses come together?', ['Site to site VPN over the internet lines', 'A cable from Quezon City to Laguna', 'Everybody in Laguna installs a VPN from an ad', 'E-mails with the X-ray pictures'], 'A rented line would also work, for ten times the price. For 8 people, a tunnel is right.'),
    pick('“Never again offline for a day.” What do you plan?', ['Two providers over different ways: fiber, and 5G as a reserve', 'Two contracts with the same provider', 'A bigger router', 'A sign “Back soon”'], 'Two contracts in the same cable are one contract.'),
    cli(
      'The switch in QC: staff, guests and devices.',
      { ...SW, name: 'QC-SW1', goals: [['VLAN 10 Staff, 20 Guests, 30 Devices', 'show vlan brief', '^10 +Staff[\\s\\S]*^20 +Guests[\\s\\S]*^30 +Devices'], ['Fa0/1 to Fa0/6 are for the staff', 'show vlan brief', '^10 +Staff +active Fa0/1, Fa0/2\\n +Fa0/3, Fa0/4\\n +Fa0/5, Fa0/6'], ['Fa0/8 is for the X-ray machine, in VLAN 30', 'show interfaces status', '^Fa0/8 .*connected +30'], ['Gi0/1 to the router is a trunk for these three', 'show interfaces trunk', '^Gi0/1 +trunking .* 10,20,30$']], way: 'enable\nconfigure terminal\nvlan 10\nname Staff\nvlan 20\nname Guests\nvlan 30\nname Devices\ninterface range fa0/1 - 6\nswitchport mode access\nswitchport access vlan 10\ninterface fa0/8\nswitchport mode access\nswitchport access vlan 30\ninterface gi0/1\nswitchport mode trunk\nswitchport trunk allowed vlan 10,20,30\nend\nshow vlan brief' },
      'The access point will also hang on a trunk: one name for the staff, one for the guests.',
    ),
    cli(
      'The router in QC: guests reach the internet, but nothing in 10.0.0.0/8. The list is called GUESTS, on Gi0/0.20.',
      { ...R1, name: 'QC-R1', start: OFFICE, goals: [['A guest does not reach the server 10.1.10.20', 'packet in Gi0/0.20 tcp 10.1.20.8 10.1.10.20 443', '^deny'], ['A guest does not reach Laguna, 10.2.10.5', 'packet in Gi0/0.20 tcp 10.1.20.8 10.2.10.5 445', '^deny'], ['A guest opens a website', 'packet in Gi0/0.20 tcp 10.1.20.8 198.51.100.7 443', '^permit$']], way: 'enable\nconfigure terminal\nip access-list extended GUESTS\ndeny ip any 10.0.0.0 0.255.255.255\npermit ip any any\ninterface gi0/0.20\nip access-group GUESTS in\nend' },
      'One line for all houses, also for those that do not exist yet. That is the reward for a good address plan.',
    ),
    value('X-ray pictures have 40 MB each. How many seconds does one take to Laguna, over 20 Mbit/s?', 16, '40 × 8 = 320 megabits, divided by 20 is 16 seconds. The dentist has a patient in the chair. So talk about a faster line, or about a copy in Laguna.'),
    pick('How many access points for the waiting room with 20 people and the 6 treatment rooms with concrete walls?', ['Two or three, spread out, with little power', 'One big one at the entrance', 'Seven, one per room, at full power', 'None, there is 5G'], '20 people are few for one box. The walls are the reason for the others.'),
    order('Before you hand it over: the test. In which order?', ['Staff reach the server and the internet', 'A guest tries to reach the server, and fails', 'Laguna opens a patient record', 'Pull out the fiber, and see whether 5G takes over', 'Hand over the plan, the table of ports and the passwords in a safe'], 'Test also what must **not** work. Nobody ever calls you because a guest could see too much.'),
    note(
      'The document',
      'What the clinic gets from you, on five pages:',
      steps('A drawing with layers, devices and lines', 'The table of VLANs and addresses', 'The rules, in normal sentences: who may do what', 'What happens if … dies, for each device', 'What it costs, once and per month'),
      key('A good network is one that nobody talks about. Congratulations: from now on nobody will ever thank you, except on the day when it does not work.'),
    ),
  ),
];
