const mockUserFindMany = jest.fn();
const mockUserCount = jest.fn();
jest.mock('@prisma/client', () => ({
  Role: { PATIENT: 'PATIENT', DOCTOR: 'DOCTOR', NURSE: 'NURSE', ADMIN: 'ADMIN' },
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: { findMany: mockUserFindMany, count: mockUserCount }
  }))
}));
import { getUsers } from '../src/controllers/user.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('user role filter validation', () => {
  it('rejects unknown role filters before querying users', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getUsers({ query: { role: 'ROOT' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockUserFindMany).not.toHaveBeenCalled();
  });
});
