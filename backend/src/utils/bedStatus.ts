import { BedStatus } from '@prisma/client';

export const isBedStatus = (value: unknown): value is BedStatus =>
  typeof value === 'string' && Object.values(BedStatus).includes(value as BedStatus);
