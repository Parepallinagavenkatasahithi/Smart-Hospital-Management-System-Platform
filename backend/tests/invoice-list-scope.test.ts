var mockPatientFindUnique: jest.Mock;
var mockInvoiceFindMany: jest.Mock;

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { findUnique: (...args: unknown[]) => mockPatientFindUnique(...args) },
    invoice: { findMany: (...args: unknown[]) => mockInvoiceFindMany(...args) }
  }))
}));

import { Response } from 'express';
import { AuthRequest } from '../src/middleware/auth.middleware';

describe('invoice list patient scoping', () => {
  let getInvoices: typeof import('../src/controllers/billing.controller').getInvoices;

  beforeEach(() => {
    mockPatientFindUnique = jest.fn();
    mockInvoiceFindMany = jest.fn();
    ({ getInvoices } = require('../src/controllers/billing.controller'));
  });

  it('does not query invoices when the patient profile is missing', async () => {
    mockPatientFindUnique.mockResolvedValue(null);
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getInvoices({
      user: { userId: 'patient-user-1', email: 'patient@example.com', role: 'PATIENT' },
      query: {}
    } as unknown as AuthRequest, response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ success: true, data: [] });
    expect(mockInvoiceFindMany).not.toHaveBeenCalled();
  });
});
