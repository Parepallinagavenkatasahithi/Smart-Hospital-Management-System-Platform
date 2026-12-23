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

describe('patient detail route access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (patientRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/:id' && layer.route.methods.get)?.route;
    if (!route || route.stack.length < 3) {
      throw new Error('Patient detail authorization middleware is missing');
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

  it('denies unrelated staff roles access to clinical patient details', () => {
    const { response, next } = invokeGuard('PHARMACIST');
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows patients and clinicians through for owner-scoped access', () => {
    expect(invokeGuard('PATIENT').next).toHaveBeenCalled();
    expect(invokeGuard('DOCTOR').next).toHaveBeenCalled();
  });
});
