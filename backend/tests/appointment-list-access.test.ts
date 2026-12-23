import { NextFunction, Request, RequestHandler, Response } from 'express';
jest.mock('../src/controllers/appointment.controller', () => ({
  getAppointments: jest.fn(),
  createAppointment: jest.fn(),
  updateAppointmentStatus: jest.fn()
}));

import appointmentRoutes from '../src/routes/appointment.routes';

type RouteLayer = {
  route?: {
    path: string;
    methods: Record<string, boolean>;
    stack: Array<{ handle: RequestHandler }>;
  };
};

describe('appointment list route access', () => {
  const guard = (appointmentRoutes as unknown as { stack: RouteLayer[] }).stack
    .find((layer) => layer.route?.path === '/' && layer.route.methods.get)?.route?.stack[1].handle;

  it('is configured with a role guard', () => {
    expect(guard).toBeDefined();
  });

  it('denies unrelated staff roles', () => {
    if (!guard) throw new Error('Appointment role guard is missing');
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    const next = jest.fn() as NextFunction;
    guard({ user: { role: 'PHARMACIST' } } as unknown as Request, response, next);
    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
