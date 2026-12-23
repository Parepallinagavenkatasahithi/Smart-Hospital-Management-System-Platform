import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockFindMany = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    prescription: { findMany: mockFindMany }
  }))
}));

import { getPrescriptions } from '../src/controllers/prescription.controller';

describe('prescription list user data', () => {
  beforeEach(() => {
    mockFindMany.mockResolvedValue([]);
  });

  it('selects only names and identifiers for nested users', async () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getPrescriptions(
      { user: { userId: 'user-id', role: 'MANAGEMENT' }, query: {} } as unknown as AuthRequest,
      response
    );

    const include = mockFindMany.mock.calls[0][0].include;
    expect(include.patient.include.user.select).toEqual({ id: true, firstName: true, lastName: true });
    expect(include.doctor.include.user.select).toEqual({ id: true, firstName: true, lastName: true });
  });
});
