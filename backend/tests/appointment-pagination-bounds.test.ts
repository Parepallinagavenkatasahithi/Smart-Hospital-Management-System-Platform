const mockAppointmentFindMany = jest.fn();
const mockAppointmentCount = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    appointment: { findMany: mockAppointmentFindMany, count: mockAppointmentCount }
  }))
}));

import { getAppointments } from '../src/controllers/appointment.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('appointment list pagination bounds', () => {
  const response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  } as unknown as Response;

  beforeEach(() => {
    jest.clearAllMocks();
    mockAppointmentFindMany.mockResolvedValue([]);
    mockAppointmentCount.mockResolvedValue(0);
  });

  it('defaults invalid pagination and caps oversized page sizes', async () => {
    await getAppointments({ query: { page: '-3', limit: '1000' } } as unknown as AuthRequest, response);

    expect(mockAppointmentFindMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 0, take: 100 }));
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      pagination: expect.objectContaining({ page: 1, limit: 100 })
    }));
  });
});
