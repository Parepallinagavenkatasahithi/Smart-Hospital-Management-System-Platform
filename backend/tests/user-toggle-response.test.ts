var mockUserFindUnique: jest.Mock;
var mockUserUpdate: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: {
      findUnique: (...args: unknown[]) => mockUserFindUnique(...args),
      update: (...args: unknown[]) => mockUserUpdate(...args)
    }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('user status toggle response', () => {
  let toggleUserStatus: typeof import('../src/controllers/user.controller').toggleUserStatus;

  beforeEach(() => {
    mockUserFindUnique = jest.fn();
    mockUserUpdate = jest.fn();
    ({ toggleUserStatus } = require('../src/controllers/user.controller'));
  });

  it('selects only account profile fields for its response', async () => {
    mockUserFindUnique.mockResolvedValue({ id: 'user-1', isActive: true });
    mockUserUpdate.mockResolvedValue({ id: 'user-1', isActive: false });
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await toggleUserStatus({
      params: { id: 'user-1' }
    } as unknown as AuthRequest, response);

    expect(mockUserUpdate).toHaveBeenCalledWith(expect.objectContaining({
      select: expect.not.objectContaining({ passwordHash: true })
    }));
    expect(response.status).toHaveBeenCalledWith(200);
  });
});
