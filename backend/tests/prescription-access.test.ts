import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/prescription.controller', () => ({
  getPrescriptions: jest.fn(),
  createPrescription: jest.fn(),
  dispensePrescription: jest.fn()
}));

import prescriptionRoutes from '../src/routes/prescription.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('prescription workflow access', () => {
  const getRoleGuard = (path: string, method: 'post' | 'patch'): RequestHandler => {
    const route = (prescriptionRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === path && layer.route.methods[method])?.route;

    if (!route || route.stack.length < 3) {
      throw new Error(`Prescription authorization middleware is missing for ${path}`);
    }

    return route.stack[1].handle;
  };

  const invokeGuard = (path: string, method: 'post' | 'patch', role: string) => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;
    const next = jest.fn() as NextFunction;

    getRoleGuard(path, method)({ user: { role } } as unknown as Request, response, next);
    return { response, next };
  };

  it('limits prescribing to doctors and dispensing to pharmacists', () => {
    expect(invokeGuard('/', 'post', 'PATIENT').response.status).toHaveBeenCalledWith(403);
    expect(invokeGuard('/:id/dispense', 'patch', 'PATIENT').response.status).toHaveBeenCalledWith(403);
    expect(invokeGuard('/', 'post', 'DOCTOR').next).toHaveBeenCalled();
    expect(invokeGuard('/:id/dispense', 'patch', 'PHARMACIST').next).toHaveBeenCalled();
  });
});
