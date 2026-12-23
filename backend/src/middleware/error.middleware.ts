import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[SHMS Error Handler]:', err);

  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;
  const message = isServerError ? 'Internal Server Error' : err.message || 'Internal Server Error';
  const errorCode = err.code || 'INTERNAL_ERROR';

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      details: isServerError ? null : err.details || null
    }
  });
};
