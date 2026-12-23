import { NextFunction, Response } from 'express';
import { AuthRequest, authenticateToken } from '../src/middleware/auth.middleware';

describe('authenticateToken', () => {
  const createResponse = () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    return response as unknown as Response;
  };

  it.each(['Basic token', 'Bearer', 'Bearer token extra'])(
    'rejects malformed authorization header %s',
    (authorization) => {
      const request = { headers: { authorization } } as AuthRequest;
      const response = createResponse();
      const next = jest.fn() as NextFunction;

      authenticateToken(request, response, next);

      expect(response.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    }
  );

  it('returns 401 for an invalid token', () => {
    const request = { headers: { authorization: 'Bearer invalid.token.value' } } as AuthRequest;
    const response = createResponse();
    const next = jest.fn() as NextFunction;

    authenticateToken(request, response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
