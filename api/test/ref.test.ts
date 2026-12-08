import { describe, expect, it } from 'vitest';
import { newRef, REF_PATTERN } from '../src/ref';

describe('newRef', () => {
  it('uses the Zurich date and an unambiguous suffix', () => {
    // 23:30 UTC on 7 Dec is already 8 Dec in Zurich.
    const ref = newRef(new Date('2026-12-07T23:30:00Z'), () => 0);
    expect(ref).toBe('RX-261208-2222');
    expect(REF_PATTERN.test(ref)).toBe(true);
  });

  it('never contains 0, O, 1, I or L in the suffix', () => {
    for (let i = 0; i < 200; i++) expect(newRef().slice(-4)).not.toMatch(/[01OIL]/);
  });
});
