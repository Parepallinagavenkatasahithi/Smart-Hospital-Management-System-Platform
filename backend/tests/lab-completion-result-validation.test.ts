const mockLabRequestUpdate = jest.fn();
jest.mock('@prisma/client', () => ({
  LabStatus: { COMPLETED: 'COMPLETED' },
  PrismaClient: jest.fn().mockImplementation(() => ({ labRequest: { update: mockLabRequestUpdate } }))
}));
import { updateLabStatus } from '../src/controllers/lab.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('lab completion result validation', () => {
  it('requires a non-empty result before marking a request complete', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await updateLabStatus({ params: { id: 'lab-1' }, body: { status: 'COMPLETED', resultData: '  ' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockLabRequestUpdate).not.toHaveBeenCalled();
  });
});
