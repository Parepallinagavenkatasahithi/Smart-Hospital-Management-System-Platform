const mockMedicineFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ medicine: { findMany: mockMedicineFindMany } }))
}));
import { getMedicines } from '../src/controllers/pharmacy.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('pharmacy search length limit', () => {
  it('rejects excessively long searches before running catalog queries', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getMedicines({ query: { search: 'm'.repeat(101) } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockMedicineFindMany).not.toHaveBeenCalled();
  });
});
