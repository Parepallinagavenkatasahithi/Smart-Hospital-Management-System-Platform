import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/record.controller', () => ({
  getMedicalRecords: jest.fn(),
  createMedicalRecord: jest.fn()
}));

import recordRoutes from '../src/routes/record.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('medical record list route access', () => {
  const guard = (recordRoutes as unknown as { stack: RouteLayer[] }).stack
    .find((layer) => layer.route?.path === '/' && layer.route.methods.get)?.route?.stack[1].handle;

  it('denies staff without clinical-record access', () => {
    if (!guard) throw new Error('Medical record role guard is missing');
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    const next = jest.fn() as NextFunction;
    guard({ user: { role: 'ACCOUNTANT' } } as unknown as Request, response, next);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows clinical users', () => {
    if (!guard) throw new Error('Medical record role guard is missing');
    const next = jest.fn() as NextFunction;
    guard(
      { user: { role: 'NURSE' } } as unknown as Request,
      { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response,
      next
    );
    expect(next).toHaveBeenCalled();
  });
});
