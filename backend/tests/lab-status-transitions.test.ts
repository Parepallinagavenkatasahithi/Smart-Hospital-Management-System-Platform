const mockLabRequestFindUnique = jest.fn();
const mockLabRequestUpdate = jest.fn();
jest.mock('@prisma/client', () => ({
  LabStatus: { ORDERED: 'ORDERED', PENDING: 'PENDING', SAMPLE_COLLECTED: 'SAMPLE_COLLECTED', PROCESSING: 'PROCESSING', COMPLETED: 'COMPLETED', CANCELLED: 'CANCELLED' },
  PrismaClient: jest.fn().mockImplementation(() => ({
    labRequest: { findUnique: mockLabRequestFindUnique, update: mockLabRequestUpdate }
  }))
}));
import { updateLabStatus } from '../src/controllers/lab.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('lab request status transitions', () => {
  it('rejects attempts to reopen a completed request', async () => {
    mockLabRequestFindUnique.mockResolvedValue({ id: 'lab-1', status: 'COMPLETED' });
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await updateLabStatus({ params: { id: 'lab-1' }, body: { status: 'PROCESSING' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(409);
    expect(mockLabRequestUpdate).not.toHaveBeenCalled();
  });
});
