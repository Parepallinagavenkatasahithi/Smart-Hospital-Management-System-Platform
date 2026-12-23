import { NextFunction, Request, Response } from 'express';
import { errorHandler } from '../src/middleware/error.middleware';

describe('errorHandler status and code validation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([500, 700])('uses a generic server code for status %s', (statusCode) => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;
    const error = Object.assign(new Error('database error'), { statusCode, code: 'P2002' });
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    errorHandler(error, {} as Request, response, jest.fn() as NextFunction);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'database error', details: null }
    });
  });
});
