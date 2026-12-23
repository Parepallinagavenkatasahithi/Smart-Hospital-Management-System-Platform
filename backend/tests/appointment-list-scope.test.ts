var mockPatientFindUnique: jest.Mock;
var mockStaffFindUnique: jest.Mock;
var mockAppointmentFindMany: jest.Mock;
var mockAppointmentCount: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findUnique: (...args: unknown[]) => mockPatientFindUnique(...args) },
    staff: { findUnique: (...args: unknown[]) => mockStaffFindUnique(...args) },
    appointment: {
      findMany: (...args: unknown[]) => mockAppointmentFindMany(...args),
      count: (...args: unknown[]) => mockAppointmentCount(...args)
    }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('appointment list profile scoping', () => {
  let getAppointments: typeof import('../src/controllers/appointment.controller').getAppointments;

  beforeEach(() => {
    mockPatientFindUnique = jest.fn();
    mockStaffFindUnique = jest.fn();
    mockAppointmentFindMany = jest.fn();
    mockAppointmentCount = jest.fn();
    ({ getAppointments } = require('../src/controllers/appointment.controller'));
  });

  it.each(['PATIENT', 'DOCTOR'])('returns no appointments for %s without a linked profile', async (role) => {
    mockPatientFindUnique.mockResolvedValue(null);
    mockStaffFindUnique.mockResolvedValue(null);
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getAppointments({
      user: { userId: 'user-1', email: 'user@example.com', role },
      query: {}
    } as unknown as AuthRequest, response);

    expect(response.json).toHaveBeenCalledWith({
      success: true,
      data: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 }
    });
    expect(mockAppointmentFindMany).not.toHaveBeenCalled();
    expect(mockAppointmentCount).not.toHaveBeenCalled();
  });
});
