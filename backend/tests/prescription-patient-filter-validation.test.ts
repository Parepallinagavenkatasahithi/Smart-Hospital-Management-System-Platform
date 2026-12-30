const mockPrescriptionFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ prescription: { findMany: mockPrescriptionFindMany } }))
}));
import { getPrescriptions } from '../src/controllers/prescription.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('prescription patient filter validation', () => {
  it('rejects repeated patient identifiers before querying prescriptions', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getPrescriptions({ query: { patientId: ['p1', 'p2'] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockPrescriptionFindMany).not.toHaveBeenCalled();
  });
});
