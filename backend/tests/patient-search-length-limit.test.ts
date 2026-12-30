const mockPatientFindMany = jest.fn();
const mockPatientCount = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ patient: { findMany: mockPatientFindMany, count: mockPatientCount } }))
}));
import { getPatients } from '../src/controllers/patient.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('patient search length limit', () => {
  it('rejects excessively long searches before running database queries', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getPatients({ query: { search: 'x'.repeat(101) } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockPatientFindMany).not.toHaveBeenCalled();
  });
});
