const mockLabRequestFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  LabStatus: { ORDERED: 'ORDERED', PENDING: 'PENDING', SAMPLE_COLLECTED: 'SAMPLE_COLLECTED', PROCESSING: 'PROCESSING', COMPLETED: 'COMPLETED', CANCELLED: 'CANCELLED' },
  PrismaClient: jest.fn().mockImplementation(() => ({ labRequest: { findMany: mockLabRequestFindMany } }))
}));
import { getLabRequests } from '../src/controllers/lab.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('lab status filter validation', () => {
  it('rejects unknown status values before querying requests', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getLabRequests({ query: { status: 'UNKNOWN' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockLabRequestFindMany).not.toHaveBeenCalled();
  });
});
