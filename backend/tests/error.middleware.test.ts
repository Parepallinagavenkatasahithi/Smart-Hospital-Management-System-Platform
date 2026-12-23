import { NextFunction, Request, Response } from 'express';
import { errorHandler } from '../src/middleware/error.middleware';

describe('errorHandler', () => {
  const createResponse = () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    return response as unknown as Response;
  };

  it('does not expose server error messages or details to clients', () => {
    const response = createResponse();
    const error = Object.assign(new Error('database connection failed'), {
      statusCode: 500,
      details: { connectionString: 'private' }
    });

    errorHandler(error, {} as Request, response, jest.fn() as NextFunction);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Internal Server Error', details: null }
    });
  });
});
