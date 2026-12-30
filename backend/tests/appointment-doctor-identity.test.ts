const mockAppointmentCreate = jest.fn();
const mockStaffFindUnique = jest.fn();
jest.mock('@prisma/client', () => ({
  AppointmentStatus: { SCHEDULED: 'SCHEDULED' },
  PrismaClient: jest.fn().mockImplementation(() => ({
    appointment: { create: mockAppointmentCreate },
    staff: { findUnique: mockStaffFindUnique }
  }))
}));
import { createAppointment } from '../src/controllers/appointment.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('doctor appointment identity', () => {
  it('uses the authenticated doctor profile instead of a client-supplied doctor ID', async () => {
    mockStaffFindUnique.mockResolvedValue({ id: 'staff-authenticated' });
    mockAppointmentCreate.mockResolvedValue({ id: 'appointment-1' });
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createAppointment({
      body: { patientId: 'patient-1', doctorId: 'staff-other', departmentId: 'dept-1', appointmentDate: '2027-01-15' },
      user: { role: 'DOCTOR', userId: 'user-doctor' }
    } as unknown as AuthRequest, response);
    expect(mockAppointmentCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ doctorId: 'staff-authenticated' })
    }));
  });
});
