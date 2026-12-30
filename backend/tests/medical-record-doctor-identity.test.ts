const mockMedicalRecordCreate = jest.fn();
const mockStaffFindUnique = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    medicalRecord: { create: mockMedicalRecordCreate },
    staff: { findUnique: mockStaffFindUnique }
  }))
}));
import { createMedicalRecord } from '../src/controllers/record.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('doctor medical record identity', () => {
  it('rejects doctor accounts without a staff profile instead of accepting a supplied doctor ID', async () => {
    mockStaffFindUnique.mockResolvedValue(null);
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createMedicalRecord({
      body: { patientId: 'patient-1', doctorId: 'staff-other' },
      user: { role: 'DOCTOR', userId: 'user-doctor' }
    } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(mockMedicalRecordCreate).not.toHaveBeenCalled();
  });
});
