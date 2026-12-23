import { getJwtSecret } from '../src/utils/jwtSecret';

describe('JWT secret configuration', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalJwtSecret = process.env.JWT_SECRET;

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  it('uses the configured secret when present', () => {
    process.env.JWT_SECRET = 'configured-secret';
    process.env.NODE_ENV = 'production';

    expect(getJwtSecret()).toBe('configured-secret');
  });

  it('fails closed outside tests when the secret is missing', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';

    expect(() => getJwtSecret()).toThrow('JWT_SECRET must be configured');
  });
});
