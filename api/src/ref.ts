import { randomInt } from 'node:crypto';

/** No 0/O, 1/I/L: case numbers get read out over the phone. */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export const REF_PATTERN = /^RX-\d{6}-[2-9A-HJKMNP-Z]{4}$/;

/** RX-YYMMDD-XXXX, date in Zurich time so it matches what the caller sees. */
export function newRef(now: Date = new Date(), rand: (max: number) => number = randomInt): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: '2-digit', month: '2-digit', day: '2-digit' })
    .formatToParts(now)
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  const suffix = Array.from({ length: 4 }, () => ALPHABET[rand(ALPHABET.length)]).join('');
  return `RX-${parts.year}${parts.month}${parts.day}-${suffix}`;
}
