import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/bed.controller', () => ({
  getWards: jest.fn(),
  updateBedStatus: jest.fn()
}));

import bedRoutes from '../src/routes/bed.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('bed status route access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (bedRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/beds/:id/status' && layer.route.methods.patch)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error('Bed status authorization middleware is missing');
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

  it('denies patient users from changing bed status', () => {
    const { response, next } = invokeGuard('PATIENT');

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows nurses to update beds', () => {
    expect(invokeGuard('NURSE').next).toHaveBeenCalled();
  });
});
