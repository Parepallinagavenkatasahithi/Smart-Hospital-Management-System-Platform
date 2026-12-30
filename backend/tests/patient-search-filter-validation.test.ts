const mockPatientFindMany = jest.fn();
const mockPatientCount = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findMany: mockPatientFindMany, count: mockPatientCount }
  }))
}));
import { getPatients } from '../src/controllers/patient.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('patient search filter validation', () => {
  it('rejects repeated search parameters rather than passing arrays to Prisma', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getPatients({ query: { search: ['Alice', 'Bob'] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockPatientFindMany).not.toHaveBeenCalled();
  });
});
