import { careful, further, key, list, match, note, order, pick, raw, table, value, type More } from '../types.ts';

export default {
  3: further([
    note(
      'The MAC table',
      'A switch starts empty. From every frame it learns: **this source address is on this port**. To deliver, it looks up the destination.',
      table(['Destination is', 'The switch does'], ['known', 'sends out that one port'], ['unknown', 'floods all other ports'], ['broadcast', 'floods all other ports']),
      'A **MAC address** has 48 bits, written as `3C:52:82:1A:0F:9E`. The first half names the maker. Entries are forgotten after a few minutes of silence, so a moved computer is found again.',
    ),
    pick('From which field does a switch learn?', ['The source MAC address', 'The destination MAC address', 'The website name', 'The cable color'], 'The sender shows where it is.'),
    note(
      'VLANs',
      'One physical switch can be cut into several separate networks, **VLANs**: for example staff, students and cameras. A frame from one VLAN does not reach another without a router.',
      list('an **access port** belongs to one VLAN, for a PC', 'a **trunk port** carries several VLANs, marked with a tag, between switches'),
      careful('Two cables between the same switches make a loop. Spanning Tree Protocol blocks one of them until the other fails.'),
      key('A VLAN separates, a router connects.'),
    ),
    pick('Which port carries many VLANs between two switches?', ['Trunk', 'Access', 'Console', 'Power'], 'Frames are tagged there.'),
  ], value('How many bits has a MAC address?', 48, 'Six bytes.')),

  7: further([
    note(
      'The shape of an IPv6 address',
      '128 bits, eight groups of four hex digits.',
      raw('sh', '2001:0db8:0000:0000:0000:ff00:0042:8329\n2001:db8::ff00:42:8329'),
      list('drop leading zeros in a group', 'replace **one** run of all-zero groups with `::`', 'only once, or nobody knows how many zeros each stands for'),
      table(['Starts with', 'Kind'], ['fe80::', 'link-local, only this cable'], ['2000 to 3fff', 'public'], ['::1', 'yourself']),
    ),
    pick('Which is the loopback address?', ['::1', 'fe80::', '2001:db8::', 'ff02::'], 'It means this machine.'),
    note(
      'Living with both',
      'Most networks run **dual stack**: each device has an IPv4 and an IPv6 address and uses whichever works for the destination.',
      list('a usual LAN is a **/64**', 'devices can make their own address from what the router announces (SLAAC)', 'there is no broadcast; multicast does that job', 'NAT is not needed, so a **firewall** must do the protecting'),
      careful('Public addresses on every device do not mean everything should be reachable.'),
    ),
    value('How many bits does an IPv6 address have?', 128, 'Four times the length of IPv4.'),
  ]),

  8: further([
    note(
      'Longest match',
      table(['Network', 'Send to'], ['10.0.0.0/8', 'router A'], ['10.0.20.0/24', 'router B'], ['0.0.0.0/0', 'the provider']),
      'For 10.0.20.9 both of the first two fit. The **more specific** one (/24) wins. For 8.8.8.8 only the last fits: it is the **default route**, used when nothing else does.',
      'A PC does the same, smaller: same network, send directly; otherwise, send to the default gateway.',
    ),
    pick('With this table, where does 10.5.1.1 go?', ['router A', 'router B', 'the provider', 'it is dropped'], 'Only the /8 and the default fit, and /8 is longer.'),
    note(
      'What changes at each hop',
      table(['', 'Stays', 'Changes'], ['IP addresses', 'source and destination', 'only with NAT'], ['MAC addresses', '', 'every hop'], ['TTL', '', 'minus one per router']),
      'TTL stops a packet from circling forever. `traceroute` uses this: it sends packets with TTL 1, 2, 3 and notes who reports that each one expired.',
      key('MAC for the next step, IP for the whole journey.'),
    ),
    value('A packet leaves with TTL 64 and passes 6 routers. What is its TTL?', 58, 'One less per router.'),
  ]),

  9: further([
    note(
      'Ports to remember',
      table(['Port', 'Service'], ['22', 'SSH'], ['53', 'DNS'], ['80', 'HTTP'], ['443', 'HTTPS'], ['5432', 'PostgreSQL'], ['3306', 'MySQL']),
      'An address finds the machine; the port finds the program on it. A connection is identified by four things: both addresses and both ports, which is how one server holds thousands of visitors on port 443.',
    ),
    match('Port and service', { '22': 'SSH', '53': 'DNS', '443': 'HTTPS', '5432': 'PostgreSQL' }, 'Common well-known ports.'),
    note(
      'How TCP makes it reliable',
      list('**handshake**: SYN, SYN-ACK, ACK', 'every byte is numbered', 'the receiver acknowledges what arrived', 'what is not acknowledged is sent again', 'the speed is reduced when the network is crowded'),
      'UDP does none of that. A lost piece of a live call is useless a second later, so waiting for it would only add delay.',
      key('TCP for correct, UDP for now.'),
    ),
    order('The TCP handshake.', ['SYN', 'SYN-ACK', 'ACK', 'Data flows'], 'Three messages, then data.'),
  ]),

  12: further([
    note(
      'A ladder of tests',
      raw('sh', 'ipconfig            # do I have an address?\nping 127.0.0.1      # does my stack work?\nping 192.168.1.1    # does the gateway answer?\nping 8.8.8.8        # can I get out?\nping example.com    # do names work?'),
      'Stop at the first step that fails: the problem lives there. An address starting with `169.254` means the device got **none** from DHCP.',
    ),
    pick('8.8.8.8 answers but example.com does not. What is broken?', ['DNS', 'The cable', 'The gateway', 'The network card'], 'The path works, the name lookup does not.'),
    note(
      'Questions before commands',
      list('who is affected: one, a room, everyone?', 'since when, and what changed just before?', 'always, or sometimes?', 'what exactly is shown on the screen?'),
      table(['Affected', 'Look at'], ['one PC', 'its cable, settings'], ['one room', 'its switch'], ['everyone', 'router, provider, DNS']),
      careful('Change one thing at a time, and put it back if it did not help. Otherwise you will not know what fixed it, or what you broke.'),
      key('Write down the fault and the fix: it will return.'),
    ),
    pick('One whole room is offline. What do you check first?', ['The switch of that room and its uplink', 'Each keyboard', 'The website’s server', 'The monitor cables'], 'They share it.'),
  ]),
} satisfies More;
