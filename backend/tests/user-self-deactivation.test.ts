const mockUserFindUnique = jest.fn();
const mockUserUpdate = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: { findUnique: mockUserFindUnique, update: mockUserUpdate }
  }))
}));
import { toggleUserStatus } from '../src/controllers/user.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('user status self-deactivation', () => {
  it('prevents an administrator from disabling their own active account', async () => {
    mockUserFindUnique.mockResolvedValue({ id: 'admin-1', isActive: true });
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await toggleUserStatus({ params: { id: 'admin-1' }, user: { userId: 'admin-1' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(409);
    expect(mockUserUpdate).not.toHaveBeenCalled();
  });
});
