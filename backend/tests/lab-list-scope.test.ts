var mockPatientFindUnique: jest.Mock;
var mockLabRequestFindMany: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findUnique: (...args: unknown[]) => mockPatientFindUnique(...args) },
    labRequest: { findMany: (...args: unknown[]) => mockLabRequestFindMany(...args) }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('lab request list patient scoping', () => {
  let getLabRequests: typeof import('../src/controllers/lab.controller').getLabRequests;

  beforeEach(() => {
    mockPatientFindUnique = jest.fn();
    mockLabRequestFindMany = jest.fn();
    ({ getLabRequests } = require('../src/controllers/lab.controller'));
  });

  it('returns no lab requests when the patient profile is missing', async () => {
    mockPatientFindUnique.mockResolvedValue(null);
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getLabRequests({
      user: { userId: 'patient-user-1', email: 'patient@example.com', role: 'PATIENT' },
      query: {}
    } as unknown as AuthRequest, response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ success: true, data: [] });
    expect(mockLabRequestFindMany).not.toHaveBeenCalled();
  });
});
