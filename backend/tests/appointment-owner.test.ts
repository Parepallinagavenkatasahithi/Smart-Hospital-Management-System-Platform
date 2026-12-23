var mockPatientFindUnique: jest.Mock;
var mockAppointmentCreate: jest.Mock;

jest.mock('@prisma/client', () => ({
  AppointmentStatus: { SCHEDULED: 'SCHEDULED' },
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findUnique: (...args: unknown[]) => mockPatientFindUnique(...args) },
    appointment: { create: (...args: unknown[]) => mockAppointmentCreate(...args) }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('patient appointment ownership', () => {
  let createAppointment: typeof import('../src/controllers/appointment.controller').createAppointment;

  beforeEach(() => {
    mockPatientFindUnique = jest.fn();
    mockAppointmentCreate = jest.fn();
    ({ createAppointment } = require('../src/controllers/appointment.controller'));
  });

  const createResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  }) as unknown as Response;

  it('does not trust a submitted patient ID when the user has no profile', async () => {
    mockPatientFindUnique.mockResolvedValue(null);
    const response = createResponse();

    await createAppointment({
      user: { userId: 'user-1', email: 'patient@example.com', role: 'PATIENT' },
      body: {
        patientId: 'another-patient',
        doctorId: 'doctor-1',
        departmentId: 'department-1',
        appointmentDate: '2030-01-01'
      }
    } as unknown as AuthRequest, response);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(mockAppointmentCreate).not.toHaveBeenCalled();
  });

  it('always assigns the authenticated patient profile', async () => {
    mockPatientFindUnique.mockResolvedValue({ id: 'patient-1' });
    mockAppointmentCreate.mockResolvedValue({ id: 'appointment-1' });
    const response = createResponse();

    await createAppointment({
      user: { userId: 'user-1', email: 'patient@example.com', role: 'PATIENT' },
      body: {
        patientId: 'another-patient',
        doctorId: 'doctor-1',
        departmentId: 'department-1',
        appointmentDate: '2030-01-01'
      }
    } as unknown as AuthRequest, response);

    expect(mockAppointmentCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ patientId: 'patient-1' })
    }));
    expect(response.status).toHaveBeenCalledWith(201);
  });
});
