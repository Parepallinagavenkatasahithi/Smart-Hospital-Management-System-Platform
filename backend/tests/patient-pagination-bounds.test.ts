const mockPatientFindMany = jest.fn();
const mockPatientCount = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findMany: mockPatientFindMany, count: mockPatientCount }
  }))
}));

import { getPatients } from '../src/controllers/patient.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('patient list pagination bounds', () => {
  const response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  } as unknown as Response;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPatientFindMany.mockResolvedValue([]);
    mockPatientCount.mockResolvedValue(0);
  });

  it('uses safe defaults for invalid page values and caps oversized pages', async () => {
    const request = { query: { page: '-2', limit: '1000' } } as unknown as AuthRequest;

    await getPatients(request, response);

    expect(mockPatientFindMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 0, take: 100 }));
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      pagination: expect.objectContaining({ page: 1, limit: 100 })
    }));
  });

  it('accepts positive integer page and limit values', async () => {
    const request = { query: { page: '3', limit: '25' } } as unknown as AuthRequest;

    await getPatients(request, response);

    expect(mockPatientFindMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 50, take: 25 }));
  });
});
