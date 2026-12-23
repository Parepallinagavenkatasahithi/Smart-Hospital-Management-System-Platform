import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/pharmacy.controller', () => ({
  getMedicines: jest.fn(),
  addMedicine: jest.fn()
}));

import pharmacyRoutes from '../src/routes/pharmacy.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('pharmacy catalog write access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (pharmacyRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/' && layer.route.methods.post)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error('Pharmacy write authorization middleware is missing');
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

  it('denies non-pharmacy staff', () => {
    const { response, next } = invokeGuard('PATIENT');

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows pharmacists', () => {
    expect(invokeGuard('PHARMACIST').next).toHaveBeenCalled();
  });
});
