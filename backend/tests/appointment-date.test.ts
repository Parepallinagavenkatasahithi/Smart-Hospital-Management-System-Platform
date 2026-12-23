import { parseAppointmentDate } from '../src/utils/appointmentDate';

describe('parseAppointmentDate', () => {
  it('parses valid date input', () => {
    expect(parseAppointmentDate('2030-01-02')?.toISOString()).toBe('2030-01-02T00:00:00.000Z');
  });

  it.each([undefined, null, '', 'not-a-date', '2030-13-40', 123])(
    'rejects invalid date input %s',
    (value) => {
      expect(parseAppointmentDate(value)).toBeNull();
    }
  );
});
