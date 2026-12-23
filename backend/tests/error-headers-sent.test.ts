import { NextFunction, Request, Response } from 'express';
import { errorHandler } from '../src/middleware/error.middleware';

describe('errorHandler after response headers are sent', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('forwards the error to Express without writing a second response', () => {
    const error = new Error('stream failed');
    const response = {
      headersSent: true,
      status: jest.fn(),
      json: jest.fn()
    } as unknown as Response;
    const next = jest.fn() as NextFunction;
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    errorHandler(error, {} as Request, response, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(response.status).not.toHaveBeenCalled();
    expect(response.json).not.toHaveBeenCalled();
  });
});
