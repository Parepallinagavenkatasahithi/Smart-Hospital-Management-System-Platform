const mockUserFindMany = jest.fn();
const mockUserCount = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: { findMany: mockUserFindMany, count: mockUserCount }
  }))
}));
import { getUsers } from '../src/controllers/user.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('user list pagination bounds', () => {
  it('defaults invalid pages and caps oversized page sizes', async () => {
    mockUserFindMany.mockResolvedValue([]);
    mockUserCount.mockResolvedValue(0);
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getUsers({ query: { page: '-2', limit: '1000' } } as unknown as AuthRequest, response);
    expect(mockUserFindMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 0, take: 100 }));
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ pagination: expect.objectContaining({ page: 1, limit: 100 }) }));
  });
});
