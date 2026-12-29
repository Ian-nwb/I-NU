/** Files that are closed with a password, as ansible-vault does it. The look is the real one. The lock is a smaller one of our own. */
import { bytes, hex, sha256, unhex } from './hash.ts';

export const LOCKED = '$ANSIBLE_VAULT;';
/** What somebody types at a prompt is not in here. So it is always the same word. */
export const TYPED = '\u0000';
const mixed = (b: Uint8Array, key: string): Uint8Array => {
  let pad = new Uint8Array();
  return b.map((x, i) => {
    if (i % 32 === 0) pad = unhex(sha256(bytes(`${key}${i}`))) as Uint8Array<ArrayBuffer>;
    return x ^ pad[i % 32]!;
  });
};
export function close(text: string, password: string): string {
  const salt = sha256(bytes(`${text}${password}`));
  const key = sha256(bytes(`${password}${salt}`));
  const inside = hex(mixed(bytes(text), key));
  const all = hex(bytes(`${salt}\n${sha256(bytes(`${key}${inside}`))}\n${inside}`));
  return `${LOCKED}1.1;AES256\n${all.match(/.{1,80}/g)!.join('\n')}\n`;
}
/** The text, or nothing if none of the passwords fits. */
export function open(text: string, passwords: string[]): string | undefined {
  const [salt = '', mark = '', inside = ''] = new TextDecoder().decode(unhex(text.replace(/^.*\n/, '').replace(/\s/g, ''))).split('\n');
  for (const p of passwords) {
    const key = sha256(bytes(`${p}${salt}`));
    if (sha256(bytes(`${key}${inside}`)) === mark) return new TextDecoder().decode(mixed(unhex(inside), key));
  }
  return undefined;
}
