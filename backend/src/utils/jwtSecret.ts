const TEST_JWT_SECRET = 'shms-test-only-jwt-secret';

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === 'test') {
    return TEST_JWT_SECRET;
  }

  throw new Error('JWT_SECRET must be configured');
};
