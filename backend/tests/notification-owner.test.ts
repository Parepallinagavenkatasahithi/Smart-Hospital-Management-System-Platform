var mockUpdateMany: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    notification: {
      updateMany: (...args: unknown[]) => mockUpdateMany(...args)
    }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('markAsRead notification ownership', () => {
  let markAsRead: typeof import('../src/controllers/notification.controller').markAsRead;

  beforeEach(() => {
    mockUpdateMany = jest.fn();
    ({ markAsRead } = require('../src/controllers/notification.controller'));
  });

  it('scopes the update to the authenticated user', async () => {
    mockUpdateMany.mockResolvedValue({ count: 1 });
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await markAsRead({
      user: { userId: 'user-1', email: 'user@example.com', role: 'PATIENT' },
      params: { id: 'notification-1' }
    } as unknown as AuthRequest, response);

    expect(mockUpdateMany).toHaveBeenCalledWith({
      where: { id: 'notification-1', userId: 'user-1' },
      data: { isRead: true }
    });
    expect(response.status).toHaveBeenCalledWith(200);
  });

  it('returns not found when the notification does not belong to the user', async () => {
    mockUpdateMany.mockResolvedValue({ count: 0 });
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await markAsRead({
      user: { userId: 'user-1', email: 'user@example.com', role: 'PATIENT' },
      params: { id: 'notification-2' }
    } as unknown as AuthRequest, response);

    expect(response.status).toHaveBeenCalledWith(404);
  });
});
