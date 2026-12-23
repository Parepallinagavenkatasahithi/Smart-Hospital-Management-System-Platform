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

describe('appointment status route access', () => {
  const getRoleGuard = (): RequestHandler => {
    const route = (appointmentRoutes as unknown as { stack: RouteLayer[] }).stack
      .find((layer) => layer.route?.path === '/:id/status' && layer.route.methods.patch)?.route;

    if (!route || route.stack.length < 3) {
      throw new Error('Appointment status authorization middleware is missing');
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

  it('denies patients from changing appointment status', () => {
    const { response, next } = invokeGuard('PATIENT');

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows clinical and reception staff', () => {
    expect(invokeGuard('DOCTOR').next).toHaveBeenCalled();
    expect(invokeGuard('RECEPTIONIST').next).toHaveBeenCalled();
  });
});
