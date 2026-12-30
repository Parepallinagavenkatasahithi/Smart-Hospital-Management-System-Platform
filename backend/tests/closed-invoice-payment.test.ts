const mockInvoiceFindUnique = jest.fn();
const mockPaymentCreate = jest.fn();
jest.mock('@prisma/client', () => ({
  InvoiceStatus: { PENDING: 'PENDING', PARTIALLY_PAID: 'PARTIALLY_PAID', PAID: 'PAID', CANCELLED: 'CANCELLED', REFUNDED: 'REFUNDED' },
  PrismaClient: jest.fn().mockImplementation(() => ({
    invoice: { findUnique: mockInvoiceFindUnique, update: jest.fn() },
    payment: { create: mockPaymentCreate }
  }))
}));
import { recordPayment } from '../src/controllers/billing.controller';
import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

describe('invoice payment lifecycle', () => {
  it('rejects payments for cancelled invoices', async () => {
    mockInvoiceFindUnique.mockResolvedValue({ id: 'invoice-1', status: 'CANCELLED', paidAmount: 0, finalAmount: 100 });
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
    await recordPayment({ body: { invoiceId: 'invoice-1', amount: '10' } } as unknown as AuthRequest, response);
    expect(response.status).toHaveBeenCalledWith(409);
    expect(mockPaymentCreate).not.toHaveBeenCalled();
  });
});
