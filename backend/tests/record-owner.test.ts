var mockPatientFindUnique: jest.Mock;
var mockMedicalRecordFindMany: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findUnique: (...args: unknown[]) => mockPatientFindUnique(...args) },
    medicalRecord: { findMany: (...args: unknown[]) => mockMedicalRecordFindMany(...args) }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('patient medical record scoping', () => {
  let getMedicalRecords: typeof import('../src/controllers/record.controller').getMedicalRecords;

  beforeEach(() => {
    mockPatientFindUnique = jest.fn();
    mockMedicalRecordFindMany = jest.fn();
    ({ getMedicalRecords } = require('../src/controllers/record.controller'));
  });

  it('does not perform an unscoped query without a patient profile', async () => {
    mockPatientFindUnique.mockResolvedValue(null);
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getMedicalRecords({
      user: { userId: 'user-1', email: 'patient@example.com', role: 'PATIENT' },
      query: {}
    } as unknown as AuthRequest, response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ success: true, data: [] });
    expect(mockMedicalRecordFindMany).not.toHaveBeenCalled();
  });
});
