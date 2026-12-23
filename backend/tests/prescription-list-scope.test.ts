var mockPatientFindUnique: jest.Mock;
var mockPrescriptionFindMany: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findUnique: (...args: unknown[]) => mockPatientFindUnique(...args) },
    prescription: { findMany: (...args: unknown[]) => mockPrescriptionFindMany(...args) }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('prescription list patient scoping', () => {
  let getPrescriptions: typeof import('../src/controllers/prescription.controller').getPrescriptions;

  beforeEach(() => {
    mockPatientFindUnique = jest.fn();
    mockPrescriptionFindMany = jest.fn();
    ({ getPrescriptions } = require('../src/controllers/prescription.controller'));
  });

  it('returns no prescriptions when the patient profile is missing', async () => {
    mockPatientFindUnique.mockResolvedValue(null);
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getPrescriptions({
      user: { userId: 'patient-user-1', email: 'patient@example.com', role: 'PATIENT' },
      query: {}
    } as unknown as AuthRequest, response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ success: true, data: [] });
    expect(mockPrescriptionFindMany).not.toHaveBeenCalled();
  });
});
