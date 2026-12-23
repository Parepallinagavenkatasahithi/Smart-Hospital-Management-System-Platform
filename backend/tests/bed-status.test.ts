import { BedStatus } from '@prisma/client';
import { isBedStatus } from '../src/utils/bedStatus';

describe('isBedStatus', () => {
  it('accepts defined bed status values', () => {
    expect(isBedStatus(BedStatus.AVAILABLE)).toBe(true);
    expect(isBedStatus(BedStatus.MAINTENANCE)).toBe(true);
  });

  it.each([undefined, null, '', 'UNKNOWN', 1])('rejects invalid status %s', (value) => {
    expect(isBedStatus(value)).toBe(false);
  });
});
