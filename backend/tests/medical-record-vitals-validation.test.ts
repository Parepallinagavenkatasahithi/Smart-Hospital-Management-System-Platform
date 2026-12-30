const mockMedicalRecordCreate = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ medicalRecord: { create: mockMedicalRecordCreate } }))
}));
import { createMedicalRecord } from '../src/controllers/record.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('medical record vitals validation', () => {
  it('rejects array-shaped vitals before creating a record', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createMedicalRecord({ body: { patientId: 'patient-1', doctorId: 'doctor-1', vitals: [] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockMedicalRecordCreate).not.toHaveBeenCalled();
  });
});
