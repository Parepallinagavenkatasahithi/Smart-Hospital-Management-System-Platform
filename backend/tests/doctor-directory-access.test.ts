import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/doctor.controller', () => ({ getDoctors: jest.fn() }));

import doctorRoutes from '../src/routes/doctor.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('doctor directory route access', () => {
  const guard = (doctorRoutes as unknown as { stack: RouteLayer[] }).stack
    .find((layer) => layer.route?.path === '/' && layer.route.methods.get)?.route?.stack[1].handle;

  it('denies unrelated operational roles', () => {
    if (!guard) throw new Error('Doctor directory role guard is missing');
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    const next = jest.fn() as NextFunction;
    guard({ user: { role: 'ACCOUNTANT' } } as unknown as Request, response, next);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows patients to find care providers', () => {
    if (!guard) throw new Error('Doctor directory role guard is missing');
    const next = jest.fn() as NextFunction;
    guard(
      { user: { role: 'PATIENT' } } as unknown as Request,
      { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response,
      next
    );
    expect(next).toHaveBeenCalled();
  });
});
