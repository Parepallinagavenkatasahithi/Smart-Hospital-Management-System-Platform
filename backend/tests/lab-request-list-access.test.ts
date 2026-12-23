import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/lab.controller', () => ({
  getLabRequests: jest.fn(),
  createLabRequest: jest.fn(),
  updateLabStatus: jest.fn()
}));

import labRoutes from '../src/routes/lab.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('lab request list route access', () => {
  const guard = (labRoutes as unknown as { stack: RouteLayer[] }).stack
    .find((layer) => layer.route?.path === '/' && layer.route.methods.get)?.route?.stack[1].handle;

  it('denies unrelated staff', () => {
    if (!guard) throw new Error('Lab request role guard is missing');
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    const next = jest.fn() as NextFunction;
    guard({ user: { role: 'ACCOUNTANT' } } as unknown as Request, response, next);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows laboratory staff', () => {
    if (!guard) throw new Error('Lab request role guard is missing');
    const next = jest.fn() as NextFunction;
    guard(
      { user: { role: 'LAB_TECHNICIAN' } } as unknown as Request,
      { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response,
      next
    );
    expect(next).toHaveBeenCalled();
  });
});
