const mockStaffFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ staff: { findMany: mockStaffFindMany } }))
}));
import { getDoctors } from '../src/controllers/doctor.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('doctor directory search length limit', () => {
  it('rejects excessively long searches before running directory queries', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getDoctors({ query: { search: 'd'.repeat(101) } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockStaffFindMany).not.toHaveBeenCalled();
  });
});
