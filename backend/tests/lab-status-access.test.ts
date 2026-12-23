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

describe('laboratory status route access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (labRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/:id/status' && layer.route.methods.patch)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error('Laboratory status authorization middleware is missing');
    }

    return route.stack[1].handle;
  };

  const invokeGuard = (role: string) => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;
    const next = jest.fn() as NextFunction;

    getRoleGuard()({ user: { role } } as unknown as Request, response, next);
    return { response, next };
  };

  it('denies non-laboratory users', () => {
    const { response, next } = invokeGuard('PATIENT');

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows laboratory technicians', () => {
    expect(invokeGuard('LAB_TECHNICIAN').next).toHaveBeenCalled();
  });
});
