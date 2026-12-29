/** The servers of Panaderya Luna, for Systems Administration: web1 (the order page), db1 (the orders), bak1 (the backups). */
import type { AdWorld } from '../lang/win/ad.ts';
import type { LinuxSession, WinSession } from './types.ts';

type World = Partial<LinuxSession>;
type Machine = NonNullable<World['machines']>[string];
type Service = NonNullable<World['services']>[string];

export const NGINX: Service = { about: 'A high performance web server', site: true, user: 'root' };
/** The shop of the bakery: a small program that answers on port 3000. */
export const SHOP = '/srv/shop/server.js';
export const SHOP_RUNS = { port: 3000, at: '127.0.0.1', says: ['listening on 3000'], web: { '/': '<h1>Panaderya Luna</h1>\n', '/health': 'ok\n', '/api/bread': '[{"name":"pan de sal","price":4}]\n' } };
/** Its files, and node, which lies in /usr/bin. */
export const SHOP_FILES: Record<string, string> = { '/usr/bin/node': '', [SHOP]: '// the shop\n' };
export const SHOP_UNIT = `[Unit]
Description=Order page of Panaderya Luna
After=network.target

[Service]
User=shop
WorkingDirectory=/srv/shop
ExecStart=/usr/bin/node /srv/shop/server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
`;
/** nginx in front of the shop. */
export const SHOP_SITE = `server {
    listen 80;
    server_name luna.example;

    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}
`;
/** A machine in the network of the bakery. */
export const machine = (ip: number, more: Machine = {}): Machine => ({ ip: `10.0.5.${ip}`, up: 61.1, disk: [40, 18], ...more });
/** The laptop of Ana, with a network behind it. */
export const fromLaptop = (machines: Record<string, Machine>, more: World = {}): World => ({ name: 'laptop', ip: '10.0.5.2', machines, ...more });
/** Somebody is already signed in on a server. */
export const on = (name: string, more: World = {}): World => ({ name, ip: { web1: '10.0.5.11', db1: '10.0.5.20', bak1: '10.0.5.30' }[name] ?? '10.0.5.50', up: 61.1, disk: [40, 18], machines: {}, ...more });
/** The key is made, and lies on these machines. */
export const keysOn = (...names: string[]): string => ['ssh-keygen -t ed25519', ...names.map((n) => `ssh-copy-id ${n}`)].join('; ');

/** The office: who works there, and in which groups. */
export const AD: AdWorld & { users: NonNullable<AdWorld['users']> } = {
  ous: ['Staff', 'Staff/Sales', 'Staff/Bakery', 'Staff/Office', 'Groups'],
  users: {
    ana: { name: 'Ana Santos', ou: 'Staff/Office', dept: 'Office', title: 'Administrator' },
    ben: { name: 'Ben Cruz', ou: 'Staff/Office', dept: 'Office', title: 'Administrator' },
    joy: { name: 'Joy Dizon', ou: 'Staff/Sales', dept: 'Sales', title: 'Cashier' },
    lia: { name: 'Lia Reyes', ou: 'Staff/Bakery', dept: 'Bakery', title: 'Baker' },
  },
  groups: {
    'G-Sales': { ou: 'Groups', members: ['joy'] },
    'G-Bakery': { ou: 'Groups', members: ['lia'] },
    'DL-Prices-Change': { ou: 'Groups', scope: 'DomainLocal', members: ['G-Sales'] },
  },
};
/** A Windows server of the office: FS1 with the files, DC1 with the accounts. */
export const winOn = (name: string, more: Partial<WinSession> = {}): Partial<WinSession> & { name: string } => ({ name, ip: name === 'DC1' ? '10.0.5.40' : '10.0.5.41', domain: 'luna.example', ...more, files: { 'C:\\Luna\\bread.csv': 'Name,Price\npan de sal,4\nensaymada,35\nube cake,650\n', ...more.files } });

/** Three web servers without anything on them, and Ansible on the laptop. `each` belongs to one of them: { web2: {…} }. */
export const fleet = (files: Record<string, string> = {}, each: Record<string, Partial<Machine>> = {}, more: World = {}): World => ({
  ...fromLaptop(Object.fromEntries(['web1', 'web2', 'web3'].map((n, i) => [n, machine(11 + i, { services: { nginx: { ...NGINX, absent: true } }, ...each[n] })]))),
  start: keysOn('web1', 'web2', 'web3'),
  ...more,
  files: { '~/ansible.cfg': '[defaults]\ninventory = hosts.ini\n', '~/hosts.ini': '[web]\nweb1\nweb2\nweb3\n', ...files },
});
/** The playbook with which everything begins. */
export const SITE_YML = `- name: Web servers
  hosts: web
  become: true
  tasks:
    - name: nginx is installed
      apt:
        name: nginx
        state: present

    - name: The page is there
      copy:
        src: index.html
        dest: /var/www/html/index.html

    - name: nginx is running
      service:
        name: nginx
        state: started
        enabled: true
`;
