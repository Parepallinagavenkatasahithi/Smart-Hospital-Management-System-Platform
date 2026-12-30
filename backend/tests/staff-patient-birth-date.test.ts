const mockUserFindUnique = jest.fn();
const mockPatientCreate = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: { findUnique: mockUserFindUnique },
    patient: { create: mockPatientCreate }
  }))
}));
import { createPatient } from '../src/controllers/patient.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('staff patient birth date validation', () => {
  it('rejects future birth dates before querying or creating accounts', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createPatient({ body: { dateOfBirth: '2999-01-01' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockUserFindUnique).not.toHaveBeenCalled();
    expect(mockPatientCreate).not.toHaveBeenCalled();
  });
});
