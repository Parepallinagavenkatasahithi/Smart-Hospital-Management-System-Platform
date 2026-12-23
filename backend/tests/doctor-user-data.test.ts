import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockFindMany = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    staff: { findMany: mockFindMany }
  }))
}));

import { getDoctors } from '../src/controllers/doctor.controller';

describe('doctor directory user data', () => {
  beforeEach(() => {
    mockFindMany.mockResolvedValue([]);
  });

  it('omits sensitive account fields from nested doctor users', async () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getDoctors({ query: {} } as unknown as AuthRequest, response);

    expect(mockFindMany.mock.calls[0][0].include.user.select).toEqual({
      id: true,
      firstName: true,
      lastName: true,
      email: true
    });
  });
});
