const mockAppointmentCreate = jest.fn();
jest.mock('@prisma/client', () => ({
  AppointmentStatus: { SCHEDULED: 'SCHEDULED' },
  PrismaClient: jest.fn().mockImplementation(() => ({ appointment: { create: mockAppointmentCreate } }))
}));
import { createAppointment } from '../src/controllers/appointment.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('appointment time slot validation', () => {
  it('rejects malformed time slots before creating appointments', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createAppointment({
      body: { patientId: 'patient-1', doctorId: 'doctor-1', departmentId: 'dept-1', appointmentDate: '2027-01-15', timeSlot: 'midnight' },
      user: { role: 'ADMIN', userId: 'admin' }
    } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockAppointmentCreate).not.toHaveBeenCalled();
  });
});
