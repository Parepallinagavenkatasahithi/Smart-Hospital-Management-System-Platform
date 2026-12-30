const mockMedicalRecordFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ medicalRecord: { findMany: mockMedicalRecordFindMany } }))
}));
import { getMedicalRecords } from '../src/controllers/record.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('medical record query filters', () => {
  it('rejects repeated doctor identifiers before querying records', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getMedicalRecords({ query: { doctorId: ['d1', 'd2'] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockMedicalRecordFindMany).not.toHaveBeenCalled();
  });
});
