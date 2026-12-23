import { AppointmentStatus } from '@prisma/client';
import { isAppointmentStatus } from '../src/utils/appointmentStatus';

describe('isAppointmentStatus', () => {
  it('accepts defined appointment status values', () => {
    expect(isAppointmentStatus(AppointmentStatus.SCHEDULED)).toBe(true);
    expect(isAppointmentStatus(AppointmentStatus.COMPLETED)).toBe(true);
  });

  it.each([undefined, null, '', 'UNKNOWN', 1])('rejects invalid status %s', (value) => {
    expect(isAppointmentStatus(value)).toBe(false);
  });
});
