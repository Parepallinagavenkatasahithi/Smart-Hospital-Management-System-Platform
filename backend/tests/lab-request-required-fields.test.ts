const mockLabRequestCreate = jest.fn();
jest.mock('@prisma/client', () => ({
  LabStatus: { ORDERED: 'ORDERED' },
  PrismaClient: jest.fn().mockImplementation(() => ({
    labRequest: { create: mockLabRequestCreate },
    staff: { findUnique: jest.fn() }
  }))
}));
import { createLabRequest } from '../src/controllers/lab.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('lab request required fields', () => {
  it('rejects incomplete requests before creating lab records', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createLabRequest({ body: { patientId: 'patient-1' }, user: { role: 'ADMIN', userId: 'admin' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockLabRequestCreate).not.toHaveBeenCalled();
  });
});
