const mockInvoiceFindMany = jest.fn();
jest.mock('@prisma/client', () => ({
  InvoiceStatus: { PENDING: 'PENDING' },
  PrismaClient: jest.fn().mockImplementation(() => ({ invoice: { findMany: mockInvoiceFindMany } }))
}));
import { getInvoices } from '../src/controllers/billing.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('invoice patient filter validation', () => {
  it('rejects repeated patient identifiers before querying invoices', async () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await getInvoices({ query: { patientId: ['p1', 'p2'] } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(mockInvoiceFindMany).not.toHaveBeenCalled();
  });
});
