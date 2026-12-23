import { Request, Response } from 'express';
import { notFoundHandler } from '../src/middleware/not-found.middleware';

describe('API not-found responses', () => {
  it('returns a structured JSON 404 response', () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    notFoundHandler({} as Request, response);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      error: { code: 'NOT_FOUND', message: 'API route not found' }
    });
  });
});
