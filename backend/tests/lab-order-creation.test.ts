import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockFindUnique = jest.fn();
const mockCreate = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    staff: { findUnique: mockFindUnique },
    labRequest: { create: mockCreate }
  })),
  LabStatus: { ORDERED: 'ORDERED' }
}));

import { createLabRequest } from '../src/controllers/lab.controller';

describe('laboratory order creation', () => {
  const response = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  }) as unknown as Response;

  beforeEach(() => {
    mockFindUnique.mockResolvedValue({ id: 'verified-doctor-id' });
    mockCreate.mockResolvedValue({ id: 'request-id' });
  });

  it('rejects non-doctors before database access', async () => {
    const res = response();
    await createLabRequest(
      { user: { userId: 'patient-user', role: 'PATIENT' }, body: {} } as unknown as AuthRequest,
      res
    );
    expect(res.status).toHaveBeenCalledWith(403);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('requires a patient and test', async () => {
    const res = response();
    await createLabRequest(
      { user: { userId: 'doctor-user', role: 'DOCTOR' }, body: { patientId: 'patient-id' } } as unknown as AuthRequest,
      res
    );
    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('uses the authenticated doctor profile instead of a client-supplied doctor ID', async () => {
    await createLabRequest(
      {
        user: { userId: 'doctor-user', role: 'DOCTOR' },
        body: { patientId: 'patient-id', testId: 'test-id', doctorId: 'forged-doctor-id' }
      } as unknown as AuthRequest,
      response()
    );
    expect(mockCreate.mock.calls[0][0].data.doctorId).toBe('verified-doctor-id');
  });
});
