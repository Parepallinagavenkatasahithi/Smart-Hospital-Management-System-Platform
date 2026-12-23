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

describe('medical record creation route access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (recordRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/' && layer.route.methods.post)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error('Medical record authorization middleware is missing');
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

  it('denies patient users from creating clinical records', () => {
    const { response, next } = invokeGuard('PATIENT');

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows doctors to create clinical records', () => {
    expect(invokeGuard('DOCTOR').next).toHaveBeenCalled();
  });
});
