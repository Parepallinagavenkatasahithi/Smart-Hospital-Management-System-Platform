import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/billing.controller', () => ({
  getInvoices: jest.fn(),
  createInvoice: jest.fn(),
  recordPayment: jest.fn()
}));

import billingRoutes from '../src/routes/billing.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('billing mutation route access', () => {
  const getRoleGuard = (path: string): RequestHandler => {
    const route = (billingRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === path && layer.route.methods.post)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error(`Billing authorization middleware is missing for ${path}`);
    }

    return route.stack[1].handle;
  };

  const invokeGuard = (path: string, role: string) => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;
    const next = jest.fn() as NextFunction;

    getRoleGuard(path)({ user: { role } } as unknown as Request, response, next);
    return { response, next };
  };

  it.each(['/', '/payments'])('denies patient billing mutations at %s', (path) => {
    const { response, next } = invokeGuard(path, 'PATIENT');

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows accountant billing actions', () => {
    expect(invokeGuard('/', 'ACCOUNTANT').next).toHaveBeenCalled();
    expect(invokeGuard('/payments', 'ACCOUNTANT').next).toHaveBeenCalled();
  });
});
