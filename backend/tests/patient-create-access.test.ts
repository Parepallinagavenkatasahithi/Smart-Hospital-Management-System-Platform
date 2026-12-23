import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/patient.controller', () => ({
  getPatients: jest.fn(),
  getPatientById: jest.fn(),
  createPatient: jest.fn()
}));

import patientRoutes from '../src/routes/patient.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('patient creation route access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (patientRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/' && layer.route.methods.post)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error('Patient creation authorization middleware is missing');
    }

    return route.stack[1].handle;
  };

  it('denies patient users from creating additional patient accounts', () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;
    const next = jest.fn() as NextFunction;

    getRoleGuard()({ user: { role: 'PATIENT' } } as unknown as Request, response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows receptionist patient registration', () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;
    const next = jest.fn() as NextFunction;

    getRoleGuard()({ user: { role: 'RECEPTIONIST' } } as unknown as Request, response, next);

    expect(next).toHaveBeenCalledTimes(1);
  });
});
