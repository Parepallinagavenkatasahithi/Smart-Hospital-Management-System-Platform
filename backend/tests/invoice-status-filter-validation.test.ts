const mockInvoiceFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  InvoiceStatus: { PENDING: 'PENDING', PARTIALLY_PAID: 'PARTIALLY_PAID', PAID: 'PAID', OVERDUE: 'OVERDUE', CANCELLED: 'CANCELLED', REFUNDED: 'REFUNDED' },
  PrismaClient: jest.fn().mockImplementation(() => ({ invoice: { findMany: mockInvoiceFindMany } }))
}));
import { getInvoices } from '../src/controllers/billing.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('invoice status filter validation', () => {
  it('rejects unknown status values before querying invoices', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getInvoices({ query: { status: 'UNKNOWN' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockInvoiceFindMany).not.toHaveBeenCalled();
  });
});
