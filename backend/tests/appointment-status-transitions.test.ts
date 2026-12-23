import { AuthRequest } from '../src/middleware/auth.middleware';
import { AppointmentStatus } from '@prisma/client';
import { Response } from 'express';

const mockFindUnique = jest.fn();
const mockUpdate = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    appointment: { findUnique: mockFindUnique, update: mockUpdate }
  })),
  AppointmentStatus: {
    SCHEDULED: 'SCHEDULED',
    CONFIRMED: 'CONFIRMED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
    NO_SHOW: 'NO_SHOW'
  }
}));

import { updateAppointmentStatus } from '../src/controllers/appointment.controller';

describe('appointment status transitions', () => {
  const response = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  }) as unknown as Response;

  beforeEach(() => {
    jest.clearAllMocks();
    mockFindUnique.mockResolvedValue({ id: 'appointment-id', status: AppointmentStatus.SCHEDULED });
    mockUpdate.mockResolvedValue({ id: 'appointment-id', status: AppointmentStatus.CONFIRMED });
  });

  it('allows a scheduled appointment to be confirmed', async () => {
    const res = response();
    await updateAppointmentStatus(
      { params: { id: 'appointment-id' }, body: { status: AppointmentStatus.CONFIRMED } } as unknown as AuthRequest,
      res
    );
    expect(mockUpdate).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('rejects transitions out of terminal statuses', async () => {
    mockFindUnique.mockResolvedValue({ id: 'appointment-id', status: AppointmentStatus.COMPLETED });
    const res = response();
    await updateAppointmentStatus(
      { params: { id: 'appointment-id' }, body: { status: AppointmentStatus.SCHEDULED } } as unknown as AuthRequest,
      res
    );
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(409);
  });

  it('returns not found for an unknown appointment', async () => {
    mockFindUnique.mockResolvedValue(null);
    const res = response();
    await updateAppointmentStatus(
      { params: { id: 'missing' }, body: { status: AppointmentStatus.CONFIRMED } } as unknown as AuthRequest,
      res
    );
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(404);
  });
});
