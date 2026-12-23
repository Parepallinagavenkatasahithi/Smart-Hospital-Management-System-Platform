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

describe('invoice list route access', () => {
  const guard = (billingRoutes as unknown as { stack: RouteLayer[] }).stack
    .find((layer) => layer.route?.path === '/' && layer.route.methods.get)?.route?.stack[1].handle;

  it('denies users outside finance and management roles', () => {
    if (!guard) throw new Error('Invoice role guard is missing');
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    const next = jest.fn() as NextFunction;
    guard({ user: { role: 'DOCTOR' } } as unknown as Request, response, next);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows finance staff', () => {
    if (!guard) throw new Error('Invoice role guard is missing');
    const next = jest.fn() as NextFunction;
    guard(
      { user: { role: 'ACCOUNTANT' } } as unknown as Request,
      { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response,
      next
    );
    expect(next).toHaveBeenCalled();
  });
});
