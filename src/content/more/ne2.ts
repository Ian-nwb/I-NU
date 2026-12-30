import { careful, further, key, list, note, order, pick, raw, table, value, type More } from '../types.ts';

export default {
  6: further([
    note(
      'Reading a routing table',
      raw('txt', 'C  192.168.1.0/24 connected, G0/0\nS  10.2.0.0/16 [1/0] via 10.0.0.2\nO  10.3.0.0/16 [110/20] via 10.0.0.6\nS* 0.0.0.0/0 [1/0] via 203.0.113.1'),
      table(['Letter', 'Learned by', 'Trust (distance)'], ['C', 'connected', '0'], ['S', 'typed by hand', '1'], ['O', 'OSPF', '110'], ['R', 'RIP', '120']),
      'In `[110/20]` the first number is the **administrative distance** (lower is trusted more) and the second the **metric** (the cost of the path).',
      key('First longest prefix, then distance, then metric.'),
    ),
    pick('The same network is known by OSPF and by a static route. Which is used by default?', ['The static route', 'The OSPF route', 'Both, always', 'Neither'], 'Distance 1 beats 110.'),
    note(
      'A static route, and the way back',
      raw('txt', '! on R1\nip route 10.2.0.0 255.255.0.0\n   192.168.12.2\n! on R2\nip route 192.168.1.0 255.255.255.0\n   192.168.12.1'),
      'The first line gets packets to Cebu. Without the second, replies from Cebu have no way home, and ping fails although the first route is right.',
      list('a **floating** static route has a higher distance and waits as a backup', 'check with `show ip route` and `traceroute`'),
      careful('Always check both directions.'),
    ),
    value('What administrative distance does a static route have by default?', 1, 'Only connected routes are trusted more.'),
  ]),

  11: further([
    note(
      'What a tunnel does',
      list('takes your whole packet', '**encrypts** it', 'puts it inside a new packet addressed to the other end', 'the other end opens it and forwards the original'),
      table(['', 'Seen from outside', 'Hidden inside'], ['addresses', 'the two VPN ends', 'the private addresses'], ['content', 'unreadable', 'your data']),
      'The extra headers leave less room for data, so a too large packet may be split or dropped. Lowering the **MTU** cures the puzzle “small pages load, big ones hang”.',
    ),
    order('A packet goes through the tunnel.', ['Original packet', 'Encrypted and wrapped', 'Crosses the internet', 'Unwrapped at the far end'], 'Wrap, travel, unwrap.'),
    note(
      'Keys, not passwords',
      raw('sh', '[Interface]\nPrivateKey = (stays on this device)\nAddress = 10.8.0.2/32\n\n[Peer]\nPublicKey = (of the server)\nEndpoint = vpn.example.com:51820\nAllowedIPs = 10.0.0.0/8\nPersistentKeepalive = 25'),
      'WireGuard gives every device its own key pair. A lost laptop is removed by deleting its public key on the server, without changing anything for the others.',
      careful('A VPN hides traffic from the local network, not from the VPN provider, and it does not make a bad website safe.'),
      key('Private keys never travel.'),
    ),
    pick('A laptop with VPN access is stolen. What do you do?', ['Remove its public key on the server', 'Change the office router’s color', 'Nothing, it is encrypted', 'Reinstall everyone’s PC'], 'That device can no longer connect.'),
  ]),
} satisfies More;
