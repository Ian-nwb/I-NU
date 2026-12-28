/** Advanced Networking, first half: a plan, the command line, VLANs, trunks, and the way between networks. */
import { paths, shout } from './toys/net.ts';
import { careful, cli, fillraw, graph, int, key, lab, lesson, list, match, note, one, order, pick, raw, sort, steps, table, term, value, type Maker } from './types.ts';

const minutes: Maker = (r) => {
  const [p, h] = one(r, [[99, 87.6], [99.5, 43.8], [99.9, 8.76]] as const);
  return value(`A network is up ${p}% of the time. A year has 8,760 hours. How many hours is it down?`, h, `${Math.round((100 - p) * 100) / 100}% of 8,760 is ${h}. The numbers after the point cost the money.`);
};
const wildcard: Maker = (r) => {
  const len = one(r, [16, 23, 24, 25, 26, 27, 28, 30]);
  const mask = [0, 8, 16, 24].map((s) => Math.max(0, Math.min(8, len - s))).map((b) => 256 - 2 ** (8 - b));
  const wild = mask.map((x) => 255 - x).join('.');
  return value(`What is the wildcard for the mask ${mask.join('.')}?`, wild, `255.255.255.255 minus the mask, part by part: ${wild}. Zero means: this must fit exactly.`);
};
const longest: Maker = (r) => {
  const x = int(r, 1, 9) * 10;
  const host = int(r, 5, 90);
  const via = ['10.9.9.1', '10.9.9.2', '10.9.9.3', '10.9.9.4'];
  const [ip, right, why] = one(r, [
    [`10.${x}.4.${host}`, 0, 'All four fit, and /24 is the most exact.'],
    [`10.${x}.7.${host}`, 1, '/24 does not fit, because of the 7. Then comes /16.'],
    [`10.200.4.${host}`, 2, 'Only /8 and the default route fit.'],
    [`172.16.4.${host}`, 3, 'Nothing fits, except for 0.0.0.0/0, which fits always.'],
  ] as const);
  return pick(`Where does the packet to ${ip} go?`, [via[right]!, ...via.filter((_, i) => i !== right)], `The longest match wins. ${why}`, raw('txt', `10.${x}.4.0/24   via 10.9.9.1\n10.${x}.0.0/16   via 10.9.9.2\n10.0.0.0/8     via 10.9.9.3\n0.0.0.0/0      via 10.9.9.4`));
};
const distance: Maker = (r) => {
  const all = [['a connected network', 0], ['a static route', 1], ['OSPF', 110], ['RIP', 120]] as const;
  const i = int(r, 0, 2);
  const j = int(r, i + 1, 3);
  return pick(`A router knows the same network twice: from ${all[j]![0]} and from ${all[i]![0]}. Which one does it use?`, [`The one from ${all[i]![0]}`, `The one from ${all[j]![0]}`, 'Both, half and half', 'None, it asks the admin'], `Administrative distance: ${all[i]![1]} beats ${all[j]![1]}. The smaller one is trusted more.`);
};
const cost: Maker = (r) => {
  const a = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)];
  const b = [int(r, 2, 12), int(r, 2, 14)];
  const [x, y] = [a[0]! + a[1]! + a[2]!, b[0]! + b[1]!];
  return x === y ? value(`OSPF: a way over links with the costs ${a.join(', ')}. What does it cost in total?`, x, `${a.join(' + ')} = ${x}.`) : value(`OSPF knows two ways. One over links with the costs ${a.join(', ')}, one with ${b.join(', ')}. Type the cost of the one it takes.`, Math.min(x, y), `${x} and ${y}. The smaller sum wins, the number of links does not matter.`);
};

const R1 = { kind: 'router', name: 'R1' } as const;
const SW = { kind: 'switch', name: 'SW1' } as const;

export const NE2A = [
  lesson(
    'Planning a company network',
    'draw a network for a whole building, and point at the one box that brings everything down',
    [
      note(
        'From one switch to a building',
        'At home, one box does everything: router, switch, Wi-Fi. A company has three hundred devices on five floors. If they all hang on each other like Christmas lights, one loose plug makes everything dark.',
        'So networks are built in **layers**, and each one has one job:',
        graph([['c', 'Core---fast, only passes on', 0, 0, 'gold'], ['d1', 'Distribution---routes, rules', 0, 1, 'blue'], ['d2', 'Distribution---routes, rules', 1, 1, 'blue'], ['a1', 'Access---floor 1', 0, 2], ['a2', 'Access---floor 2', 1, 2]], [['c', 'd1', '', 'none'], ['c', 'd2', '', 'none'], ['d1', 'a1', '', 'none'], ['d1', 'a2', '', 'none'], ['d2', 'a2', '', 'none'], ['d2', 'a1', '', 'none']], 'Each floor hangs on two switches'),
        table(['Layer', 'Job'], ['**Access**', 'the sockets in the wall. PCs, phones and access points are plugged in here'], ['**Distribution**', 'connects the floors, routes between networks, checks the rules'], ['**Core**', 'moves everything between buildings, and does nothing else']),
        'In a building with fewer than a few hundred people, core and distribution are the same two boxes. That is called a **collapsed core**.',
      ),
      sort('Which layer?', { Access: ['The printer on the third floor', 'A phone gets its power through the cable'], Distribution: ['Guests may not reach the server', 'Traffic goes from the sales network to accounting'], Core: ['Two buildings are connected with 100 gigabit fiber'] }, 'The closer to the core, the fewer rules and the more speed.'),
      note(
        'The single point of failure',
        'Go through the plan with your finger, and ask at each box and each cable: **“And if this one dies?”** If the answer is “then nobody can work”, you have found a single point of failure.',
        graph([['i', 'Internet', 0, 0, 'round'], ['r', 'One router', 0, 1, 'red'], ['s1', 'Switch 1', 0, 2, 'blue'], ['s2', 'Switch 2', 1, 2, 'blue'], ['a', 'Offices', 0, 3]], [['i', 'r', '', 'none'], ['r', 's1', '', 'none'], ['r', 's2', '', 'none'], ['s1', 'a', '', 'none'], ['s2', 'a', '', 'none']], 'Two switches, but only one router'),
        list('Two devices instead of one, with two power supplies on two different circuits', 'Two cables, on **different** ways through the building. Two fibers in the same pipe die from the same excavator', 'Two internet providers, better one over fiber and one over radio'),
        'Not everything must be double. Ask what an hour without a network costs. A sari-sari store and a hospital have different answers.',
      ),
      pick('The company has two routers, two switches and two providers. Everything stands in one room, with one aircon. Where is the single point of failure?', ['The room: fire, water, heat, or a stolen key', 'There is none anymore', 'The second provider', 'The network cards of the PCs'], 'Every June somebody finds out what stands below the leaking pipe.'),
      note(
        'What “99.9%” means',
        raw('txt', `one year = 8,760 hours

99 %     up = 87.6 hours down
99.9 %   up =  8.8 hours down
99.99 %  up = 53 minutes down`),
        'Two ways that do not depend on each other: they only fail **together** if both fail at the same time. If each one is down 1% of the time: 0.01 × 0.01 = 0.0001. That is 99.99% up. Doubling is the cheapest way to the next nine.',
        'If two things stand **one behind the other**, both have to work: 0.99 × 0.99 = 0.98. A long chain is weaker than each of its links.',
      ),
      value('Two independent lines are each down 10% of the time (it is a remote island). How many percent of the time are both down at once?', 1, '0.1 × 0.1 = 0.01 = 1%. Two bad lines are better than one good one, if they really are independent.'),
      note(
        'An address plan that can grow',
        'Give each building or floor a block, and each purpose a number that means the same **everywhere**.',
        raw('txt', `10 . building . purpose . device

10.1.10.0/24   building 1, staff
10.1.20.0/24   building 1, students
10.1.30.0/24   building 1, phones
10.1.99.0/24   building 1, the switches
10.2.10.0/24   building 2, staff`),
        'Now you read an address and know at once where the problem is. And building 2 can be written as **one** line for all others: `10.2.0.0/16`. That is called summarizing, and it keeps the tables of the routers short.',
      ),
      value('Following this plan: which network do the phones in building 3 get? Type it with /24.', '10.3.30.0/24', '10, building, purpose. If the plan is good, you never have to look into it.'),
      note(
        'Write it down',
        'The network is not finished when it works. It is finished when somebody else can repair it at three in the morning.',
        table(['Paper', 'Shows'], ['Physical plan', 'which cable goes from where to where, with the numbers on the plugs'], ['Logical plan', 'networks, VLANs, addresses, routers'], ['Table of ports', 'switch 2, port 14: room 305, socket B'], ['Change log', 'who changed what, when and why']),
        'In a crisis the last line is worth the most. Nine out of ten failures begin with a sentence like: “I only quickly …”',
      ),
      order('A new office for 80 people. In which order do you plan?', ['Ask: how many people, what do they do, what may never fail?', 'Draw the plan with layers, addresses and VLANs', 'Look for single points of failure, and decide what gets doubled', 'Buy the devices', 'Build, test, and unplug something on purpose'], 'The last step hurts, and it is the only one that proves something. Better on a Saturday, with coffee.'),
    ],
    ['Access for devices, distribution for rules, core for speed.', 'For each box: and if this one dies?', 'Two independent ways fail together only rarely: multiply.', 'An address plan with a system: building, purpose, device.', 'A network that nobody has written down is not finished.'],
    [minutes, pick('What is a collapsed core?', ['Core and distribution are the same devices', 'A core that has crashed', 'A network without routers', 'All devices in one rack'], 'Usual in every building with fewer than a few hundred people.')],
  ),

  lesson(
    'The command line of a switch',
    'move around in a switch, look at it, change something, and save it',
    [
      note(
        'A box without a screen',
        'A switch in a rack has no monitor and no mouse. You connect with a blue cable, or later over the network, and then you type. This is the language of **Cisco IOS**. Many others speak something very similar.',
        table(['Prompt', 'Where you are', 'You may'], ['`Switch>`', 'user', 'look a little'], ['`Switch#`', 'privileged', 'look at everything, save'], ['`Switch(config)#`', 'configuration', 'change the device'], ['`Switch(config-if)#`', 'a port', 'change this port']),
        raw('txt', `Switch> enable
Switch# configure terminal
Switch(config)# interface fa0/1
Switch(config-if)# exit
Switch(config)# end
Switch#`),
        '**exit** goes up by one, **end** goes back to `#` at once.',
      ),
      order('How do you get to the settings of port 1?', ['enable', 'configure terminal', 'interface fa0/1'], 'The prompt always tells where you are. Half of all errors are right commands in the wrong place.'),
      note(
        'Three helpers',
        list('**?** shows what could come next. After a space: the next word. Directly after letters: the words that begin like this', '**Tab** completes the word', '**Short forms**: as long as it is clear, a few letters are enough. `conf t` is `configure terminal`, `sh ip int br` is `show ip interface brief`'),
        term('This one is alive. Type `?`, then `enable`, then `?` again. Try `show vlan brief`.', { ...SW, name: 'Switch', goals: [], way: '' }),
      ),
      match('What does the switch want to tell you?', { '% Invalid input detected at \'^\' marker.': 'At the arrow is a word that I do not know here', '% Incomplete command.': 'Something is missing at the end', '% Ambiguous command: "s"': 'Several words begin like that', 'Nothing at all': 'It has worked' }, 'No news is good news. That is true for nearly every command line.'),
      cli(
        'Your first change: give the switch a name, and write on port 1 who sits there. Then save.',
        { ...SW, name: 'Switch', goals: [['The switch is called **SW-Library**', 'show running-config', '^hostname SW-Library$'], ['Port Fa0/1 has the description **Front desk**', 'show running-config', 'interface FastEthernet0/1\\n description Front desk'], ['The configuration is saved', 'show startup-config', '^hostname']], way: 'enable\nconfigure terminal\nhostname SW-Library\ninterface fa0/1\ndescription Front desk\nend\ncopy running-config startup-config' },
        'A name and a description cost ten seconds. On the day when something burns, they save an hour.',
      ),
      note(
        'Running and saved',
        table(['', 'Is', 'After a brownout'], ['**running-config**', 'what is active now', 'gone'], ['**startup-config**', 'what is loaded at the start', 'still there']),
        'Every change works **at once**, but only in the memory. Without `copy running-config startup-config` it is gone with the next brownout.',
        careful('Every change works at once also means: a typing mistake on the port through which you are connected throws you out. Then you walk to the rack, with the blue cable.'),
        'An old trick: before a dangerous change, type `reload in 10`. If you lock yourself out, the switch starts again with the old configuration after ten minutes. If all is well: `reload cancel`.',
      ),
      pick('You have configured everything, and it works. During the night there was a brownout. In the morning nothing works. What did you forget?', ['To save the running-config', 'To say thank you', 'To switch the ports off', 'To write a description'], 'Everyone does this exactly once.'),
      note(
        'Close the door',
        'A switch out of the box lets everybody in. The minimum:',
        raw('conf', `enable secret L0ng-And-Str4nge
service password-encryption
username ana secret Another-L0ng-0ne
ip domain-name office.example
crypto key generate rsa
line vty 0 4
 transport input ssh
 login local
line console 0
 login local`),
        table(['Command', 'Does'], ['`enable secret`', 'password for `#`, stored as a hash. The old `enable password` can be read by anybody'], ['`transport input ssh`', 'only encrypted. **Telnet** sends the password as readable text through the network'], ['`login local`', 'everybody has a name. So the log says who it was']),
      ),
      fillraw('Remote access only over SSH, with user names.', 'conf', `line vty 0 4
 transport input [[ssh|telnet|all]]
 login [[local|password|none]]`, 'vty are the virtual lines, for connections over the network. 0 to 4 are five of them.'),
      note(
        'Look first, then touch',
        table(['Command', 'Shows'], ['`show running-config`', 'everything that has been set'], ['`show interfaces status`', 'which port is connected, and in which VLAN'], ['`show ip interface brief`', 'addresses, up or down'], ['`show mac address-table`', 'who hangs behind which port'], ['`show version`', 'model, version, how long it runs']),
        '**no** in front of a command takes it back: `no shutdown`, `no description`. And `do` in front of a show command lets you look without leaving the configuration.',
      ),
      pick('How do you switch a port on that was switched off?', ['no shutdown', 'startup', 'shutdown off', 'enable'], 'You take back the switching off. On routers, ports are off at the beginning. It is the most famous forgotten command in the world.'),
    ],
    ['> user, # privileged, (config)# changes the device, (config-if)# a port.', '?, Tab and short forms help.', 'Changes work at once, but are only saved with copy run start.', 'enable secret, SSH, names instead of one shared password.', 'no takes a command back.'],
    [pick('Where must you be for the command `hostname`?', ['In (config)#', 'In >', 'In #', 'On a port'], 'It changes the device, so: configure terminal.'), pick('Which config survives a brownout?', ['startup-config', 'running-config', 'Both', 'None'], 'running lives in the memory, and that is empty without power.')],
  ),

  lesson(
    'VLANs: many networks in one box',
    'cut one switch into several networks, and put each port into the right one',
    [
      note(
        'Everybody hears everything',
        'A switch sends normal frames only to the port where they belong. But some go to **all**: broadcasts. “Who has 10.1.20.7?” “Is there a DHCP server here?” Each computer has to stop and look.',
        shout,
        'With 30 devices nobody notices. With 500, it adds up. And worse: if everybody is in one network, the PC of a guest can talk to the cash register.',
        key('A VLAN is a network of its own, made by software. Whoever is in another one is as far away as on another planet, even in the same box.'),
      ),
      pick('Ana is in VLAN 10, Ben in VLAN 20, both on the same switch. Can they reach each other?', ['No, not without a router', 'Yes, they are on the same switch', 'Yes, but slowly', 'Only over Wi-Fi'], 'For the switch these are two networks. Between networks there is always a router.'),
      note(
        'Good reasons, and a bad one',
        table(['Reason', 'Example'], ['**Security**', 'guests, cameras and accounting are separated'], ['**Quiet**', 'smaller groups, fewer broadcasts'], ['**Order**', 'the rules hang on the purpose, not on the room'], ['**Moving**', 'a colleague changes rooms: one command, no new cable']),
        'The bad reason: “more is better”. Every VLAN needs an address range, a way out and rules. A small office lives well with four: staff, guests, devices, administration.',
        'A VLAN has a **number** from 1 to 4094, and a name for humans. All ports begin in VLAN **1**.',
      ),
      note(
        'In three steps',
        raw('conf', `vlan 10
 name Staff
vlan 20
 name Guests

interface fa0/1
 switchport mode access
 switchport access vlan 10

interface range fa0/5 - 8
 switchport mode access
 switchport access vlan 20`),
        '**Access** means: this port belongs to one device and to one VLAN. The PC does not notice any of this. It has no idea that VLANs exist.',
        'With `interface range` you talk to several ports at once.',
      ),
      cli(
        'The office gets two networks. Make them, and put the ports into them.',
        { ...SW, goals: [['VLAN 10 is called **Staff**', 'show vlan brief', '^10 +Staff'], ['VLAN 20 is called **Guests**', 'show vlan brief', '^20 +Guests'], ['Port Fa0/1 is in VLAN 10', 'show interfaces status', '^Fa0/1 .*connected +10$'], ['Ports Fa0/5 to Fa0/8 are in VLAN 20', 'show interfaces status', '^Fa0/5 .* 20$\\n^Fa0/6 .* 20$\\n^Fa0/7 .* 20$\\n^Fa0/8 .* 20$']], way: 'enable\nconfigure terminal\nvlan 10\nname Staff\nvlan 20\nname Guests\ninterface fa0/1\nswitchport mode access\nswitchport access vlan 10\ninterface range fa0/5 - 8\nswitchport mode access\nswitchport access vlan 20\nend\nshow vlan brief' },
        'Afterwards always look: `show vlan brief`. The computer does what you typed, not what you meant.',
      ),
      note(
        'Read the table',
        raw('txt', `VLAN Name          Status Ports
---- ------------- ------ ------------
1    default       active Fa0/2, Fa0/3
                          Fa0/4
10   Staff         active Fa0/1
20   Guests        active Fa0/5, Fa0/6
                          Fa0/7, Fa0/8`),
        'Fa0/2 to Fa0/4 still lie in VLAN 1. Unused ports belong into a dead VLAN, and switched off. Otherwise somebody plugs in a laptop in the hallway, and is inside.',
      ),
      cli(
        'Nobody uses the ports Fa0/2 to Fa0/4. Move them into VLAN 999 with the name Parking, and switch them off.',
        { ...SW, goals: [['VLAN 999 is called **Parking**', 'show vlan brief', '^999 +Parking'], ['Fa0/2 to Fa0/4 are in it, and disabled', 'show interfaces status', '^Fa0/2 .*disabled +999$\\n^Fa0/3 .*disabled +999$\\n^Fa0/4 .*disabled +999$']], way: 'enable\nconfigure terminal\nvlan 999\nname Parking\ninterface range fa0/2 - 4\nswitchport mode access\nswitchport access vlan 999\nshutdown' },
        'Security that costs nothing. When somebody needs the port: one minute of work, and you know who asked.',
      ),
      pick('A PC was moved from Fa0/1 to Fa0/6, and now it is in the network of the guests. Why?', ['The VLAN belongs to the port, not to the PC', 'The PC has a virus', 'The cable is too long', 'The switch has to learn it again first'], 'That is why the labels on the sockets are so important. Big companies let the switch ask who is there: that is 802.1X, and it comes in the class about Wi-Fi.'),
    ],
    ['A broadcast reaches everybody in the same VLAN, and nobody else.', 'Between VLANs you need a router.', 'Make the VLAN, port to access, port into the VLAN.', 'show vlan brief: look what is really there.', 'Unused ports: into a dead VLAN, and off.'],
    [value('A switch has 24 ports. 8 are in VLAN 10, 16 in VLAN 20. A PC in VLAN 10 sends a broadcast. How many other ports get it?', 7, 'All in the same VLAN, except for the sender: 8 − 1.'), pick('In which VLAN are all ports of a new switch?', ['1', '0', '10', 'In none'], 'And that is a good reason not to use VLAN 1 for anything.')],
  ),

  lesson(
    'Trunks: many VLANs in one cable',
    'connect switches so that every VLAN exists on every floor',
    [
      note(
        'The problem with two floors',
        'VLAN 10 and VLAN 20 exist on both floors. Do you need two cables, then? With ten VLANs ten cables? No. One cable carries them all, and each frame gets a **label** with the number of its VLAN.',
        graph([['s1', 'Switch 1---floor 1', 0, 0, 'blue'], ['s2', 'Switch 2---floor 2', 0, 1, 'blue'], ['a', 'VLAN 10', 1, 0], ['b', 'VLAN 10', 1, 1]], [['s1', 's2', 'trunk: 10, 20', 'none'], ['s1', 'a', '', 'none'], ['s2', 'b', '', 'none']]),
        'Such a port is called a **trunk**. The label follows the standard **802.1Q**: four extra bytes in the frame, and in them 12 bits for the number. That is why there are 4,094 VLANs.',
        table(['Port', 'For', 'Frames'], ['access', 'one device, one VLAN', 'without a label'], ['trunk', 'switches, routers, access points', 'with a label']),
      ),
      sort('Access or trunk?', { Access: ['The PC of the receptionist', 'A printer', 'A camera'], Trunk: ['The cable to the switch on the second floor', 'An access point with Wi-Fi for staff and for guests', 'The router that connects the VLANs'] }, 'The question is: how many VLANs have to go through this cable?'),
      note(
        'On a trunk, less is more',
        raw('conf', `interface gi0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20,99
 switchport trunk native vlan 999
 switchport nonegotiate`),
        table(['Line', 'Why'], ['`mode trunk`', 'set it yourself. By default some switches negotiate it, also with an attacker'], ['`allowed vlan`', 'only what is needed on the other side'], ['`native vlan`', 'frames without a label land here. Take one that nobody uses, on **both** sides the same']),
        careful('To add a VLAN later: `switchport trunk allowed vlan add 30`. If you forget the word **add**, only 30 is allowed, and everything else is dead. This mistake has shut down whole companies.'),
      ),
      cli(
        'The cable to the second floor is in Gi0/1. Make it a trunk for VLAN 10, 20 and 99, with 999 as the native one.',
        { ...SW, start: 'enable\nconf t\nvlan 10\nname Staff\nvlan 20\nname Guests\nvlan 99\nname Admin\nvlan 999\nname Parking', goals: [['Gi0/1 is a trunk', 'show interfaces trunk', '^Gi0/1 +trunking'], ['Only 10, 20 and 99 may pass', 'show interfaces trunk', '^Gi0/1 .* 10,20,99$'], ['The native VLAN is 999', 'show interfaces trunk', '^Gi0/1 +trunking +999 ']], way: 'enable\nconfigure terminal\ninterface gi0/1\nswitchport mode trunk\nswitchport trunk allowed vlan 10,20,99\nswitchport trunk native vlan 999\nend\nshow interfaces trunk' },
        'The other side needs exactly the same lines. A trunk has two ends.',
      ),
      cli(
        'Months later: VLAN 30 for the phones is added. Let it pass, without cutting off the others.',
        { ...SW, start: 'enable\nconf t\nvlan 10\nvlan 20\nvlan 99\ninterface gi0/1\nswitchport mode trunk\nswitchport trunk allowed vlan 10,20,99', goals: [['VLAN 30 is called **Phones**', 'show vlan brief', '^30 +Phones'], ['10, 20, 99 **and** 30 may pass', 'show interfaces trunk', '^Gi0/1 .* 10,20,99,30$']], way: 'enable\nconfigure terminal\nvlan 30\nname Phones\ninterface gi0/1\nswitchport trunk allowed vlan add 30\nend\nshow interfaces trunk' },
        'With `add`. If you typed it without, you have just learned it for life, and nobody was hurt.',
      ),
      note(
        'When it does not work',
        'Ana on floor 1 cannot reach Carla on floor 2. Both are in VLAN 10. Go through this list:',
        steps('Are both ports really in VLAN 10? `show vlan brief`', 'Does VLAN 10 **exist** on both switches? A switch throws away frames for a VLAN that it does not know', 'Is the cable a trunk, on both sides? `show interfaces trunk`', 'Is 10 in the list of allowed ones, on both sides?', 'Is the native VLAN the same on both sides?'),
        'From the cable upwards, and always at both ends. Do not change three things at once: then you never find out which one it was.',
      ),
      pick('Staff (VLAN 10) works on both floors, guests (VLAN 20) only on the first. What do you check first?', ['Whether 20 is allowed on the trunk, and exists on the second switch', 'Whether the cable is broken', 'Whether the guests pay', 'Whether the PCs have a virus'], 'VLAN 10 gets through the same cable. So the cable is fine, and only the 20 is missing somewhere.'),
      note(
        'A trick of attackers',
        'If a port still negotiates, a laptop can pretend to be a switch, and gets a trunk: suddenly it is in **all** VLANs. It is called VLAN hopping. It is prevented with things you already know:',
        list('Every port for a device: `switchport mode access`', 'On trunks: `switchport nonegotiate`', 'The native VLAN is one that nobody uses', 'Unused ports are off'),
      ),
      match('Which line prevents what?', { 'switchport mode access': 'A laptop becomes a trunk', 'switchport trunk allowed vlan 10,20': 'VLANs that the other side does not need', 'shutdown': 'Somebody plugs into a free socket', 'switchport trunk native vlan 999': 'Frames without a label land in a real network' }, 'Four lines, and most of the simple attacks inside a building are over.'),
    ],
    ['A trunk carries many VLANs, each frame has a label (802.1Q).', 'Access for devices, trunk between switches and to routers.', 'Only allow what is needed, and later use the word add.', 'Both ends the same: mode, allowed, native.', 'Check from the bottom up, one thing at a time.'],
    [value('How many VLAN numbers can really be used?', 4094, '12 bits are 4,096 numbers, and 0 and 4095 are reserved.'), pick('What does `switchport trunk allowed vlan 30` do on a trunk that carried 10 and 20?', ['Only 30 passes from now on', 'It adds 30', 'Nothing', 'It deletes VLAN 30'], 'Without add, the list is replaced.')],
  ),

  lesson(
    'Routing between VLANs',
    'connect the VLANs again, in a way that you can control',
    [
      note(
        'First separate, then connect?',
        'It sounds foolish, but it is the point: between VLANs **everything** has to go through one place. And there stands somebody who can say no.',
        'Each VLAN is a network with its own addresses, and each one needs a way out: the **default gateway**. That is an address of the router **in this VLAN**.',
        table(['VLAN', 'Network', 'Gateway'], ['10 Staff', '10.1.10.0/24', '10.1.10.1'], ['20 Guests', '10.1.20.0/24', '10.1.20.1']),
      ),
      order('Ana (10.1.10.5) prints on 10.1.20.9. What happens?', ['Ana’s PC sees: another network. So it sends to its gateway', 'The frame reaches the router in VLAN 10', 'The router looks into its table, and checks the rules', 'It sends the packet out again in VLAN 20', 'The printer gets it, and answers over its own gateway'], 'The IP addresses stay the same on the whole way. The MAC addresses change at every router.'),
      note(
        'Way 1: a router on a stick',
        'One cable goes from the switch to the router, as a trunk. On the router, the port is cut into **subinterfaces**, one for each VLAN.',
        raw('conf', `interface gi0/0
 no shutdown

interface gi0/0.10
 encapsulation dot1Q 10
 ip address 10.1.10.1 255.255.255.0

interface gi0/0.20
 encapsulation dot1Q 20
 ip address 10.1.20.1 255.255.255.0`),
        'The number behind the point could be anything. Take the number of the VLAN, and thank yourself later. `encapsulation` says which label it listens to.',
        'Cheap, and good for a small office. The weak point: everything goes up **and** down through one cable.',
      ),
      cli(
        'Router on a stick. The trunk from the switch is plugged into Gi0/0.',
        { ...R1, hosts: ['10.1.10.5', '10.1.20.9'], goals: [['Gi0/0 is on', 'show ip interface brief', '^Gi0/0 +unassigned +up'], ['Gi0/0.10 has the address **10.1.10.1/24** in VLAN 10', 'show running-config', 'interface GigabitEthernet0/0\\.10\\n encapsulation dot1Q 10\\n ip address 10\\.1\\.10\\.1 255\\.255\\.255\\.0'], ['Gi0/0.20 has the address **10.1.20.1/24** in VLAN 20', 'show running-config', 'interface GigabitEthernet0/0\\.20\\n encapsulation dot1Q 20\\n ip address 10\\.1\\.20\\.1 255\\.255\\.255\\.0'], ['A ping to 10.1.20.9 gets an answer', 'ping 10.1.20.9', '100 percent']], way: 'enable\nconfigure terminal\ninterface gi0/0\nno shutdown\ninterface gi0/0.10\nencapsulation dot1Q 10\nip address 10.1.10.1 255.255.255.0\ninterface gi0/0.20\nencapsulation dot1Q 20\nip address 10.1.20.1 255.255.255.0\nend\nping 10.1.20.9' },
        'First the label, then the address. If the physical port is off, all subinterfaces are dead, too.',
      ),
      note(
        'Way 2: a switch that can route',
        'Bigger offices take a **layer 3 switch**. It routes inside, in hardware, at full speed. The gateway is then a virtual port, one for each VLAN: `interface vlan 10`.',
        raw('conf', `ip routing

interface vlan 10
 ip address 10.1.10.1 255.255.255.0
 no shutdown

interface vlan 20
 ip address 10.1.20.1 255.255.255.0
 no shutdown`),
        table(['', 'On a stick', 'Layer 3 switch'], ['Speed', 'one cable for all', 'inside of the box'], ['Costs', 'little', 'more'], ['Good for', 'a clinic, a café', 'a school, a hospital']),
      ),
      cli(
        'The same on a layer 3 switch.',
        { kind: 'switch', name: 'Core', start: 'enable\nconf t\nvlan 10\nname Staff\nvlan 20\nname Guests\ninterface fa0/1\nswitchport access vlan 10\ninterface fa0/2\nswitchport access vlan 20', hosts: ['10.1.10.5', '10.1.20.9'], goals: [['Routing is on, and VLAN 10 has the gateway **10.1.10.1/24**', 'show ip route', '^C +10\\.1\\.10\\.0/24 is connected, Vl10'], ['VLAN 20 has the gateway **10.1.20.1/24**', 'show ip route', '^C +10\\.1\\.20\\.0/24 is connected, Vl20']], way: 'enable\nconfigure terminal\nip routing\ninterface vlan 10\nip address 10.1.10.1 255.255.255.0\nno shutdown\ninterface vlan 20\nip address 10.1.20.1 255.255.255.0\nno shutdown\nend\nshow ip route' },
        'Forgotten `ip routing`? Then the switch has two addresses, and passes nothing on. This is the most frequent mistake here.',
      ),
      note(
        'And who hands out the addresses?',
        'DHCP begins with a broadcast, and that stays inside its VLAN. Does each VLAN need its own DHCP server, then? No. The gateway hears the call, and passes it on:',
        raw('conf', `interface vlan 10
 ip helper-address 10.1.99.10`),
        'The server sees from which gateway the question came, and takes an address from the right range. If all PCs in a **new** VLAN get addresses beginning with 169.254, you know now what was forgotten.',
      ),
      pick('New VLAN 40. The PCs there have 169.254.x.x. In the old VLANs everything is fine. What is missing, most likely?', ['ip helper-address on the gateway of VLAN 40, or the range on the DHCP server', 'New network cables', 'A second internet provider', 'Antivirus software'], '169.254 is what a PC gives itself when nobody answers.'),
    ],
    ['Every VLAN is a network with its own gateway.', 'Router on a stick: one trunk, one subinterface per VLAN.', 'Layer 3 switch: interface vlan, and ip routing.', 'The IP addresses stay, the MAC addresses change at each router.', 'DHCP over VLAN borders: ip helper-address.'],
    [pick('What is the default gateway of a PC?', ['The address of the router in the same network', 'The address of the DNS server', 'The address of the switch in VLAN 1', 'The public address of the company'], 'It has to be in the same network. Otherwise the PC could not reach the one who shows the way.'), pick('Which command on a layer 3 switch is forgotten the most?', ['ip routing', 'hostname', 'vlan 1', 'enable'], 'Without it, it is a switch with addresses.')],
  ),

  lab(
    'An office in one afternoon',
    'Three rooms, three networks, one switch and one router. You type, they answer.',
    note(
      'The order',
      'A small tax office: staff, guests in the waiting room, and two cameras. One switch, one router. The internet comes later.',
      table(['VLAN', 'Name', 'Ports', 'Network'], ['10', 'Staff', 'Fa0/1–4', '10.7.10.0/24'], ['20', 'Guests', 'Fa0/5–6', '10.7.20.0/24'], ['30', 'Cameras', 'Fa0/7', '10.7.30.0/24']),
      'The router hangs on **Gi0/1** of the switch.',
    ),
    pick('Why do the cameras get their own network?', ['They are cheap computers that never get updates. If one is taken over, it should not see the tax files', 'They need more electricity', 'Video does not work in other networks', 'So that guests can watch'], 'Cameras, TVs and light bulbs belong into a network that can reach nothing.'),
    cli(
      'The switch: three VLANs, and the ports.',
      { ...SW, name: 'Switch', goals: [['VLAN 10 Staff, on Fa0/1 to Fa0/4', 'show running-config', 'vlan 10\\n name Staff[\\s\\S]*interface FastEthernet0/1\\n switchport mode access\\n switchport access vlan 10[\\s\\S]*interface FastEthernet0/4\\n switchport mode access\\n switchport access vlan 10'], ['VLAN 20 Guests, on Fa0/5 and Fa0/6', 'show vlan brief', '^20 +Guests +active Fa0/5, Fa0/6'], ['VLAN 30 Cameras, on Fa0/7', 'show vlan brief', '^30 +Cameras +active Fa0/7'], ['Fa0/8 is not used, so it is off', 'show interfaces status', '^Fa0/8 .*disabled']], way: 'enable\nconfigure terminal\nvlan 10\nname Staff\nvlan 20\nname Guests\nvlan 30\nname Cameras\ninterface range fa0/1 - 4\nswitchport mode access\nswitchport access vlan 10\ninterface range fa0/5 - 6\nswitchport mode access\nswitchport access vlan 20\ninterface fa0/7\nswitchport mode access\nswitchport access vlan 30\ninterface fa0/8\nshutdown\nend\nshow vlan brief' },
      'Eight ports, one minute. With 48 ports it would also be one minute, thanks to range.',
    ),
    cli(
      'The way to the router: Gi0/1 becomes a trunk, only for the three VLANs.',
      { ...SW, start: 'enable\nconf t\nvlan 10\nvlan 20\nvlan 30', goals: [['Gi0/1 is a trunk for 10, 20 and 30', 'show interfaces trunk', '^Gi0/1 +trunking .* 10,20,30$'], ['Everything is saved', 'show startup-config', '^hostname']], way: 'enable\nconfigure terminal\ninterface gi0/1\nswitchport mode trunk\nswitchport trunk allowed vlan 10,20,30\nend\ncopy running-config startup-config' },
      'And saved. The next brownout can come.',
    ),
    cli(
      'The router: a gateway for each of the three. It is always the first address, .1.',
      { ...R1, hosts: ['10.7.10.5', '10.7.20.5', '10.7.30.5'], goals: [['Staff reach their gateway 10.7.10.1', 'show ip route', '10\\.7\\.10\\.0/24 is connected, Gi0/0\\.10'], ['Guests reach 10.7.20.1', 'show ip route', '10\\.7\\.20\\.0/24 is connected, Gi0/0\\.20'], ['The cameras reach 10.7.30.1', 'show ip route', '10\\.7\\.30\\.0/24 is connected, Gi0/0\\.30']], way: 'enable\nconfigure terminal\ninterface gi0/0\nno shutdown\ninterface gi0/0.10\nencapsulation dot1Q 10\nip address 10.7.10.1 255.255.255.0\ninterface gi0/0.20\nencapsulation dot1Q 20\nip address 10.7.20.1 255.255.255.0\ninterface gi0/0.30\nencapsulation dot1Q 30\nip address 10.7.30.1 255.255.255.0\nend\nshow ip route' },
      'Gi0/0 on the router, Gi0/1 on the switch: each device counts for itself.',
    ),
    pick('Everything works. Can the guests in the waiting room now reach the PCs of the staff?', ['Yes, the router passes everything on. A rule is still missing', 'No, they are in different VLANs', 'Only if they know the password', 'No, guests have Wi-Fi'], 'VLANs separate, the router connects them again. **Who** may do **what** is said by an access list. That comes in three classes.'),
    pick('The printer should be used by staff and guests. Where do you put it?', ['Into the staff network, and allow guests only the printing port', 'Into both networks, with two cables', 'Into the network of the cameras', 'Into the waiting room, without a network'], 'Open one small door, not the whole wall.'),
  ),

  lesson(
    'How a router decides',
    'read a routing table, write routes by hand, and build a detour for the bad day',
    [
      note(
        'A signpost at every crossing',
        'A router does not know the whole way. For each packet it only looks at the destination, and asks its table: **which exit?** The next router does the same again.',
        raw('txt', `C  10.1.10.0/24 is connected, Gi0/0
C  10.0.0.0/30 is connected, Gi0/1
S  10.2.0.0/16 [1/0] via 10.0.0.2
S* 0.0.0.0/0 [1/0] via 203.0.113.1`),
        table(['Letter', 'From where'], ['**C**', 'connected: a cable goes there directly'], ['**S**', 'static: a human typed it'], ['**O**', 'OSPF: another router told it']),
        'The last line fits to everything: 0.0.0.0/0, the **default route**. “If you know nothing better, go there.”',
      ),
      note(
        'The most exact one wins',
        'Often several lines fit. Then the **longest** prefix counts, so the biggest number behind the slash.',
        raw('txt', `packet to 10.2.5.77

10.2.5.0/24    fits   <- 24, this one
10.2.0.0/16    fits
0.0.0.0/0      fits always
10.3.0.0/16    does not fit`),
        'So you can say: “all of 10.2 to the left, but 10.2.5 to the right.” The order in the table does not matter.',
      ),
      pick('Which line does a packet to 10.4.8.200 take?', ['10.4.8.128/25', '10.4.8.0/24', '10.4.0.0/16', '0.0.0.0/0'], '/25 from .128 on goes from 128 to 255, so 200 fits. 25 is the longest.', raw('txt', '10.4.0.0/16\n10.4.8.0/24\n10.4.8.128/25\n0.0.0.0/0')),
      note(
        'By hand',
        raw('conf', `ip route 10.2.0.0 255.255.0.0 10.0.0.2
!        network  mask         next one
ip route 0.0.0.0 0.0.0.0 203.0.113.1`),
        '“To reach 10.2.0.0/16, give it to 10.0.0.2.” This next router must stand in a network that you can reach directly.',
        careful('Every way needs a way **back**. If R1 knows how to get to R2’s network, but R2 does not know R1’s, the ping goes there and never comes home. Half of all “it does not work” is a missing way back.'),
      ),
      cli(
        'R1 stands in Manila, R2 in Cebu has 10.2.0.0/16 behind it. Everything else goes to the provider.',
        { ...R1, start: 'enable\nconf t\ninterface gi0/0\nip address 10.0.0.1 255.255.255.252\nno shutdown\ninterface gi0/1\nip address 203.0.113.2 255.255.255.252\nno shutdown', hosts: ['10.0.0.2', '203.0.113.1', '10.2.5.7', '1.1.1.1'], goals: [['A route to **10.2.0.0/16** over 10.0.0.2', 'show ip route', '^S +10\\.2\\.0\\.0/16 .* via 10\\.0\\.0\\.2'], ['A **default route** over 203.0.113.1', 'show ip route', '^S\\* +0\\.0\\.0\\.0/0 .* via 203\\.0\\.113\\.1'], ['10.2.5.7 in Cebu answers', 'ping 10.2.5.7', '100 percent'], ['1.1.1.1 on the internet answers', 'ping 1.1.1.1', '100 percent']], way: 'enable\nconfigure terminal\nip route 10.2.0.0 255.255.0.0 10.0.0.2\nip route 0.0.0.0 0.0.0.0 203.0.113.1\nend\nshow ip route\nping 10.2.5.7' },
        'Two lines for the whole world. In Cebu you need the same in the other direction.',
      ),
      note(
        'Whom do you believe?',
        'If two **sources** know the same network, trust decides: the **administrative distance**. It is the first number in the brackets. Smaller is better.',
        table(['Source', 'Distance'], ['connected', '0'], ['static', '1'], ['OSPF', '110'], ['RIP', '120']),
        'This gives you a spare tire. A static route with the distance 200 sleeps, as long as OSPF works. It is called a **floating static route**.',
        raw('conf', 'ip route 10.2.0.0 255.255.0.0 10.8.0.2 200'),
      ),
      order('In which order does the router decide?', ['The longest prefix that fits', 'If they are equally long: the smaller administrative distance', 'If that is equal, too: the smaller cost'], 'First how exact, then whom I trust, then how expensive.'),
      note(
        'Static or dynamic?',
        table(['', 'By hand', 'Dynamic'], ['Work', 'every line, on every router', 'once per router'], ['Cable cut', 'you get a call at night', 'finds a detour in seconds'], ['Good for', 'one way in and out', 'several ways']),
        'With 3 routers, hands are fine. With 30 routers and several ways between them, let them talk to each other. That is the next class.',
      ),
      sort('By hand, or with a protocol?', { 'By hand': ['A café with one router and one provider', 'The default route to the internet'], 'With a protocol': ['Twelve branches with two lines each', 'A campus with a ring of fiber'] }, 'The question is not how big it is, but whether there is more than one way.'),
    ],
    ['A router only knows the next exit.', 'The longest prefix wins. 0.0.0.0/0 fits always, and is the last one.', 'ip route network mask next-router. And never forget the way back.', 'Distance: connected 0, static 1, OSPF 110.', 'More than one way? Then take a dynamic protocol.'],
    [longest, longest, distance],
  ),

  lesson(
    'OSPF: routers that talk to each other',
    'let routers find the best way by themselves, also when a cable is cut',
    [
      note(
        'Everybody draws the same map',
        'With **OSPF**, each router tells all others: “These are my cables, and they cost this much.” After a few seconds all of them have the same **map** of the whole area. Then each one calculates the cheapest ways for itself. You know the method: Dijkstra, from Data Structures.',
        paths,
        'If a cable dies, the neighbors tell the others. All of them erase one line on the map, and calculate again. That takes seconds, and nobody has to get up.',
      ),
      note(
        'Cost is speed',
        'OSPF does not count routers. It adds up the **cost** of each cable, and the cost comes from the speed:',
        raw('txt', `cost = 100 Mbit/s / speed of the cable

  10 Mbit/s   100 / 10  = 10
 100 Mbit/s   100 / 100 =  1
1000 Mbit/s   0.1, so   =  1  (!)`),
        'The rule is from the nineties. Then nobody could imagine gigabit in an office. Today you raise the reference on **all** routers, otherwise fiber costs the same as an old copper cable:',
        raw('conf', `router ospf 1
 auto-cost reference-bandwidth 100000`),
        'Or you set the cost of a cable by hand: `ip ospf cost 50`.',
      ),
      value('The reference is 100,000 Mbit/s. What does a cable with 1,000 Mbit/s cost?', 100, '100,000 / 1,000 = 100. A 10 gigabit cable would cost 10.'),
      note(
        'Becoming friends',
        'Every 10 seconds a router says **hello** on its cables. If the other side says hello, too, and fits, they become neighbors. If nothing is heard for 40 seconds, the other one counts as dead.',
        table(['Has to be equal on both sides', 'Otherwise'], ['network and mask', 'no neighbor'], ['area', 'no neighbor'], ['hello and dead time', 'no neighbor'], ['router ID', 'has to be **different**']),
        'The state that you want to see is **FULL**. If it is stuck in EXSTART, the two sides often have a different MTU, so a different biggest packet size.',
      ),
      pick('Two routers do not become neighbors. One has 10.0.0.1/30, the other 10.0.0.2/24. Why?', ['The masks are different', 'The addresses are too close together', 'They need the same address', 'OSPF needs three routers'], 'A ping works, and still no OSPF. Compare both sides, line by line.'),
      note(
        'The wildcard',
        'In OSPF and in access lists, the mask stands on its head. A **0** means: this part must fit. A **255** means: does not matter.',
        raw('txt', `mask       255.255.255.0
wildcard     0.  0.  0.255

255.255.255.255 - mask = wildcard`),
        raw('conf', `router ospf 1
 router-id 1.1.1.1
 network 10.1.10.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
 passive-interface gi0/2`),
        table(['Line', 'Says'], ['`network …`', 'on every port with such an address: speak OSPF, and tell others about this network'], ['`area 0`', 'the center. Small networks have only this one'], ['`passive-interface`', 'tell about it, but do not talk there: only PCs live there']),
      ),
      value('What is the wildcard for a /30, so for the mask 255.255.255.252?', '0.0.0.3', '255 − 252 = 3. It fits four addresses.'),
      cli(
        'Bring R1 into the conversation. R2 is already waiting on the other side of Gi0/0.',
        { ...R1, start: 'enable\nconf t\ninterface gi0/0\nip address 10.0.0.1 255.255.255.252\nno shutdown\ninterface gi0/1\nip address 10.1.10.1 255.255.255.0\nno shutdown', near: [{ ip: '10.0.0.2', id: '2.2.2.2', area: 0, nets: ['10.2.10.0/24', '10.2.20.0/24'] }], hosts: ['10.2.10.5'], goals: [['The router ID is **1.1.1.1**', 'show running-config', '^ router-id 1\\.1\\.1\\.1$'], ['R2 is a neighbor, in the state FULL', 'show ip ospf neighbor', '^2\\.2\\.2\\.2 +FULL'], ['Your own network 10.1.10.0/24 is told to the others', 'show running-config', '^ network 10\\.1\\.10\\.0 0\\.0\\.0\\.255 area 0$'], ['10.2.10.5 behind R2 answers', 'ping 10.2.10.5', '100 percent']], way: 'enable\nconfigure terminal\nrouter ospf 1\nrouter-id 1.1.1.1\nnetwork 10.0.0.0 0.0.0.3 area 0\nnetwork 10.1.10.0 0.0.0.255 area 0\nend\nshow ip ospf neighbor\nshow ip route' },
        'You did not type a single route, and the table has two new lines with an O. If tomorrow a third network is built behind R2, it simply appears.',
      ),
      note(
        'Areas, when it gets big',
        'If one cable flaps in Davao, every router in the country calculates again. So big companies cut the map into **areas**. Inside, everybody knows every cable. From the other areas they only get summaries.',
        graph([['z', 'Area 0---the center', 1, 0, 'gold'], ['a', 'Area 1---Luzon', 0, 1, 'blue'], ['b', 'Area 2---Visayas', 1, 1, 'blue'], ['c', 'Area 3---Mindanao', 2, 1, 'blue']], [['z', 'a', '', 'none'], ['z', 'b', '', 'none'], ['z', 'c', '', 'none']], 'All areas hang on area 0'),
        'And between **companies**, on the internet, another protocol is spoken: **BGP**. It does not ask what is fast, but what is agreed in the contract.',
      ),
      pick('Why may a neighbor on a port with only PCs be a danger?', ['Somebody could plug in his own router, and tell all others wrong ways', 'PCs get slower', 'OSPF needs too much power there', 'It is no danger'], 'So: passive-interface on all ports where people sit. And a password for OSPF between the routers.'),
    ],
    ['All routers have the same map, each one calculates the cheapest way.', 'Cost comes from the speed. The smallest sum wins, not the fewest routers.', 'Neighbors need the same network, mask, area and times.', 'Wildcard = 255.255.255.255 minus the mask.', 'passive-interface where only PCs live. Area 0 is the center.'],
    [wildcard, wildcard, cost, cost],
  ),
];
