const mockMedicineFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ medicine: { findMany: mockMedicineFindMany } }))
}));
import { getMedicines } from '../src/controllers/pharmacy.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('pharmacy search filter validation', () => {
  it('rejects repeated category values before querying medicines', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getMedicines({ query: { category: ['analgesic', 'antibiotic'] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockMedicineFindMany).not.toHaveBeenCalled();
  });
});
