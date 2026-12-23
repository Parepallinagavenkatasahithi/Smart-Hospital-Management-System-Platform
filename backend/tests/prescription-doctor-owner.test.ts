var mockStaffFindUnique: jest.Mock;
var mockPrescriptionCreate: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    staff: { findUnique: (...args: unknown[]) => mockStaffFindUnique(...args) },
    prescription: { create: (...args: unknown[]) => mockPrescriptionCreate(...args) }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('prescription doctor ownership', () => {
  let createPrescription: typeof import('../src/controllers/prescription.controller').createPrescription;

  beforeEach(() => {
    mockStaffFindUnique = jest.fn();
    mockPrescriptionCreate = jest.fn();
    ({ createPrescription } = require('../src/controllers/prescription.controller'));
  });

  it('uses the authenticated doctor profile instead of a submitted doctor ID', async () => {
    mockStaffFindUnique.mockResolvedValue({ id: 'doctor-profile-1' });
    mockPrescriptionCreate.mockResolvedValue({ id: 'prescription-1' });
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await createPrescription({
      user: { userId: 'doctor-user-1', email: 'doctor@example.com', role: 'DOCTOR' },
      body: {
        patientId: 'patient-1',
        doctorId: 'forged-doctor',
        items: [{
          medicineId: 'medicine-1',
          dosage: '1 tablet',
          frequency: 'daily',
          duration: '5 days'
        }]
      }
    } as unknown as AuthRequest, response);

    expect(mockPrescriptionCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ doctorId: 'doctor-profile-1' })
    }));
    expect(response.status).toHaveBeenCalledWith(201);
  });
});
