import { LabStatus } from '@prisma/client';
import { isLabStatus } from '../src/utils/labStatus';

describe('isLabStatus', () => {
  it('accepts defined laboratory statuses', () => {
    expect(isLabStatus(LabStatus.ORDERED)).toBe(true);
    expect(isLabStatus(LabStatus.COMPLETED)).toBe(true);
  });

  it.each([undefined, null, '', 'UNKNOWN', 1])('rejects invalid status %s', (value) => {
    expect(isLabStatus(value)).toBe(false);
  });
});
