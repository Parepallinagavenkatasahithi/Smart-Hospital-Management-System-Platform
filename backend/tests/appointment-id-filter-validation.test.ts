const mockAppointmentFindMany = jest.fn();
const mockAppointmentCount = jest.fn();
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ appointment: { findMany: mockAppointmentFindMany, count: mockAppointmentCount } }))
}));
import { getAppointments } from '../src/controllers/appointment.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('appointment identifier filters', () => {
  it('rejects repeated patient identifiers before querying appointments', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getAppointments({ query: { patientId: ['p1', 'p2'] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockAppointmentFindMany).not.toHaveBeenCalled();
  });
});
