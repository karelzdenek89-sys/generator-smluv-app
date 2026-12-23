/**
 * Holá e-mailová adresa. Zápis se jménem („x <a@b.cz>“), seznam adres ani
 * řídicí znaky neprojdou: poskytovatel by je vyložil jinak než naše limity.
 */
const PLAIN_ADDRESS_RE = /^[^\s@<>"(),:;[\]\\\p{C}]+@[^\s@<>"(),:;[\]\\\p{C}]+\.[^\s@<>"(),:;[\]\\\p{C}]+$/u;

export function isPlainEmailAddress(value: string): boolean {
  return value.length <= 200 && PLAIN_ADDRESS_RE.test(value);
}
