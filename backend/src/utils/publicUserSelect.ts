import { Prisma } from '@prisma/client';

export const publicUserSelect: Prisma.UserSelect = {
  id: true,
  email: true,
  role: true,
  firstName: true,
  lastName: true,
  phone: true,
  avatarUrl: true,
  isActive: true,
  createdAt: true,
  updatedAt: true
};
