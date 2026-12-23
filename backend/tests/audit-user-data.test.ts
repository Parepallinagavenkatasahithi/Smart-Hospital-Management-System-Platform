import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockFindMany = jest.fn();
const mockCount = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    auditLog: { findMany: mockFindMany, count: mockCount }
  }))
}));

import { getAuditLogs } from '../src/controllers/audit.controller';

describe('audit log user data', () => {
  beforeEach(() => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);
  });

  it('limits nested user data to audit attribution fields', async () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getAuditLogs({ query: {} } as unknown as AuthRequest, response);

    expect(mockFindMany.mock.calls[0][0].include.user.select).toEqual({
      id: true,
      firstName: true,
      lastName: true,
      email: true
    });
  });
});
