import { isValidDateOfBirth } from '../src/utils/dateOfBirth';

describe('isValidDateOfBirth', () => {
  it('accepts a real past calendar date', () => {
    expect(isValidDateOfBirth('2000-02-29')).toBe(true);
  });

  it.each([undefined, '', '1990-1-01', '2023-02-29', '2999-01-01'])(
    'rejects invalid date of birth input %s',
    (value) => {
      expect(isValidDateOfBirth(value)).toBe(false);
    }
  );
});
