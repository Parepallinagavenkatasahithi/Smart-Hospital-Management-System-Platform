const mockMedicalRecordCreate = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ medicalRecord: { create: mockMedicalRecordCreate } }))
}));
import { createMedicalRecord } from '../src/controllers/record.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('medical record required fields', () => {
  it('rejects missing patient and doctor identifiers before writing a record', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createMedicalRecord({ body: {}, user: { role: 'ADMIN', userId: 'admin' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockMedicalRecordCreate).not.toHaveBeenCalled();
  });
});
