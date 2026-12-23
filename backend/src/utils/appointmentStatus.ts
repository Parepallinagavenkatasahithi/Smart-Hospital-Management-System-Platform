import { AppointmentStatus } from '@prisma/client';

export const isAppointmentStatus = (value: unknown): value is AppointmentStatus =>
  typeof value === 'string' && Object.values(AppointmentStatus).includes(value as AppointmentStatus);
