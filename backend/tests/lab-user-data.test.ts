import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockFindMany = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    labRequest: { findMany: mockFindMany }
  }))
}));

import { getLabRequests } from '../src/controllers/lab.controller';

describe('lab request patient data', () => {
  beforeEach(() => {
    mockFindMany.mockResolvedValue([]);
  });

  it('selects only names and identifiers for the nested patient account', async () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getLabRequests(
      { user: { userId: 'user-id', role: 'LAB_TECHNICIAN' }, query: {} } as unknown as AuthRequest,
      response
    );

    expect(mockFindMany.mock.calls[0][0].include.patient.include.user.select)
      .toEqual({ id: true, firstName: true, lastName: true });
  });
});
