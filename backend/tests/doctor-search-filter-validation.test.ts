const mockDoctorFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ staff: { findMany: mockDoctorFindMany } }))
}));
import { getDoctors } from '../src/controllers/doctor.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('doctor directory filter validation', () => {
  it('rejects repeated search parameters rather than passing arrays to Prisma', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getDoctors({ query: { search: ['cardiology', 'neurology'] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockDoctorFindMany).not.toHaveBeenCalled();
  });
});
