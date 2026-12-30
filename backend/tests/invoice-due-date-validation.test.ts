const mockInvoiceCreate = jest.fn();
jest.mock('@prisma/client', () => ({
  InvoiceStatus: { PENDING: 'PENDING' },
  PrismaClient: jest.fn().mockImplementation(() => ({ invoice: { create: mockInvoiceCreate } }))
}));
import { createInvoice } from '../src/controllers/billing.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('invoice due date validation', () => {
  it('rejects invalid dates before attempting to create the invoice', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await createInvoice({ body: { patientId: 'patient-1', items: [], dueDate: 'not-a-date' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockInvoiceCreate).not.toHaveBeenCalled();
  });
});
