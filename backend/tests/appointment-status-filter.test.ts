const mockAppointmentFindMany = jest.fn();
const mockAppointmentCount = jest.fn();

jest.mock('@prisma/client', () => ({
  AppointmentStatus: { SCHEDULED: 'SCHEDULED', CONFIRMED: 'CONFIRMED', COMPLETED: 'COMPLETED', CANCELLED: 'CANCELLED' },
  PrismaClient: jest.fn().mockImplementation(() => ({
    appointment: { findMany: mockAppointmentFindMany, count: mockAppointmentCount }
  }))
}));

import { getAppointments } from '../src/controllers/appointment.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('appointment status filter validation', () => {
  it('rejects unknown status values before querying the database', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;

    await getAppointments({ query: { status: 'UNKNOWN' } } as unknown as AuthRequest, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockAppointmentFindMany).not.toHaveBeenCalled();
  });
});
