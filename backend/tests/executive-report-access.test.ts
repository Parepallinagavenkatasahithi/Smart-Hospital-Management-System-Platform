import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/report.controller', () => ({
  getExecutiveAnalytics: jest.fn()
}));

import reportRoutes from '../src/routes/report.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('executive report access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (reportRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/executive' && layer.route.methods.get)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error('Executive report authorization middleware is missing');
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

  it('denies patient users access to hospital-wide analytics', () => {
    const { response, next } = invokeGuard('PATIENT');

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows management users', () => {
    expect(invokeGuard('MANAGEMENT').next).toHaveBeenCalled();
  });
});
