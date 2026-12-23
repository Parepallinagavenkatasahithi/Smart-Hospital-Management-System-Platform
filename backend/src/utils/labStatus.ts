import { LabStatus } from '@prisma/client';

export const isLabStatus = (value: unknown): value is LabStatus =>
  typeof value === 'string' && Object.values(LabStatus).includes(value as LabStatus);
