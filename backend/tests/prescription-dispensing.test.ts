import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockUpdateMany = jest.fn();
const mockFindUnique = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    prescription: { updateMany: mockUpdateMany, findUnique: mockFindUnique }
  }))
}));

import { dispensePrescription } from '../src/controllers/prescription.controller';

describe('prescription dispensing', () => {
  const response = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  }) as unknown as Response;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('updates only prescriptions that have not been dispensed', async () => {
    mockUpdateMany.mockResolvedValue({ count: 1 });
    mockFindUnique.mockResolvedValue({ id: 'prescription-id', isDispensed: true });
    const res = response();

    await dispensePrescription(
      { params: { id: 'prescription-id' } } as unknown as AuthRequest,
      res
    );

    expect(mockUpdateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'prescription-id', isDispensed: false }
    }));
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('returns conflict when a prescription was already dispensed', async () => {
    mockUpdateMany.mockResolvedValue({ count: 0 });
    mockFindUnique.mockResolvedValue({ id: 'prescription-id' });
    const res = response();

    await dispensePrescription(
      { params: { id: 'prescription-id' } } as unknown as AuthRequest,
      res
    );

    expect(res.status).toHaveBeenCalledWith(409);
  });

  it('returns not found for an unknown prescription', async () => {
    mockUpdateMany.mockResolvedValue({ count: 0 });
    mockFindUnique.mockResolvedValue(null);
    const res = response();

    await dispensePrescription(
      { params: { id: 'missing' } } as unknown as AuthRequest,
      res
    );

    expect(res.status).toHaveBeenCalledWith(404);
  });
});
