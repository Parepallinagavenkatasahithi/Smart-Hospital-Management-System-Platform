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

describe('prescription list route access', () => {
  const guard = (prescriptionRoutes as unknown as { stack: RouteLayer[] }).stack
    .find((layer) => layer.route?.path === '/' && layer.route.methods.get)?.route?.stack[1].handle;

  it('denies roles without prescription access', () => {
    if (!guard) throw new Error('Prescription role guard is missing');
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    const next = jest.fn() as NextFunction;
    guard({ user: { role: 'ACCOUNTANT' } } as unknown as Request, response, next);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows pharmacy staff to access prescriptions', () => {
    if (!guard) throw new Error('Prescription role guard is missing');
    const next = jest.fn() as NextFunction;
    guard(
      { user: { role: 'PHARMACIST' } } as unknown as Request,
      { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response,
      next
    );
    expect(next).toHaveBeenCalled();
  });
});
