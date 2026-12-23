import { NextFunction, Response } from 'express';
import { AuthRequest, authorizeRoles } from '../src/middleware/auth.middleware';

describe('authorizeRoles', () => {
  const createResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  }) as unknown as Response;

  it('rejects users outside the allowed roles', () => {
    const response = createResponse();
    const next = jest.fn() as NextFunction;

    authorizeRoles('MANAGEMENT')({
      user: { userId: 'patient-1', email: 'patient@example.com', role: 'PATIENT' }
    } as unknown as AuthRequest, response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows the configured role and admin override', () => {
    const response = createResponse();
    const next = jest.fn() as NextFunction;
    const guard = authorizeRoles('MANAGEMENT');

    guard({ user: { userId: 'manager-1', email: 'manager@example.com', role: 'MANAGEMENT' } } as unknown as AuthRequest, response, next);
    guard({ user: { userId: 'admin-1', email: 'admin@example.com', role: 'ADMIN' } } as unknown as AuthRequest, response, next);

    expect(next).toHaveBeenCalledTimes(2);
  });
});
