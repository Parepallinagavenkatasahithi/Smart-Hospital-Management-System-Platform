import { publicUserSelect } from '../src/utils/publicUserSelect';

describe('patient API user selection', () => {
  it('does not request password hashes from Prisma', () => {
    expect(publicUserSelect).not.toHaveProperty('passwordHash');
    expect(publicUserSelect).toHaveProperty('email', true);
    expect(publicUserSelect).toHaveProperty('firstName', true);
  });
});
