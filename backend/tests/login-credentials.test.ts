import { parseLoginCredentials } from '../src/utils/loginCredentials';

describe('parseLoginCredentials', () => {
  it('trims the email without changing the password', () => {
    expect(parseLoginCredentials({ email: ' patient@example.com ', password: ' pass ' })).toEqual({
      email: 'patient@example.com',
      password: ' pass '
    });
  });

  it.each([
    null,
    [],
    {},
    { email: 123, password: 'secret' },
    { email: 'patient@example.com', password: null },
    { email: '   ', password: 'secret' }
  ])('rejects malformed credentials %j', (credentials) => {
    expect(parseLoginCredentials(credentials)).toBeNull();
  });
});
