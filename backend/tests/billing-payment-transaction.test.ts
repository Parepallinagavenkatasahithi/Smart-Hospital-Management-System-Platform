import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockFindUnique = jest.fn();
const mockUpdateMany = jest.fn();
const mockCreatePayment = jest.fn();
const mockTransactionClient = {
  invoice: { findUnique: mockFindUnique, updateMany: mockUpdateMany },
  payment: { create: mockCreatePayment }
};
const mockTransaction = jest.fn((callback: (transaction: typeof mockTransactionClient) => Promise<unknown>) =>
  callback(mockTransactionClient)
);

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({ $transaction: mockTransaction })),
  InvoiceStatus: { PAID: 'PAID', PARTIALLY_PAID: 'PARTIALLY_PAID' }
}));

import { recordPayment } from '../src/controllers/billing.controller';

describe('invoice payment transaction', () => {
  const response = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  }) as unknown as Response;

  beforeEach(() => {
    jest.clearAllMocks();
    mockFindUnique.mockResolvedValue({ id: 'invoice-id', paidAmount: 20, finalAmount: 100 });
    mockUpdateMany.mockResolvedValue({ count: 1 });
    mockCreatePayment.mockResolvedValue({ id: 'payment-id' });
    mockTransaction.mockImplementation((callback) => callback(mockTransactionClient));
  });

  it('updates the invoice and records the payment in one transaction', async () => {
    const res = response();
    await recordPayment(
      { body: { invoiceId: 'invoice-id', amount: '25', paymentMethod: 'CASH' } } as unknown as AuthRequest,
      res
    );
    expect(mockTransaction).toHaveBeenCalled();
    expect(mockUpdateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'invoice-id', paidAmount: 20 },
      data: { paidAmount: { increment: 25 }, status: 'PARTIALLY_PAID' }
    }));
    expect(mockCreatePayment).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('rejects concurrent invoice changes without creating a payment', async () => {
    mockUpdateMany.mockResolvedValue({ count: 0 });
    const res = response();
    await recordPayment(
      { body: { invoiceId: 'invoice-id', amount: 25 } } as unknown as AuthRequest,
      res
    );
    expect(mockCreatePayment).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(409);
  });

  it('rejects amounts above the remaining invoice balance', async () => {
    const res = response();
    await recordPayment(
      { body: { invoiceId: 'invoice-id', amount: 81 } } as unknown as AuthRequest,
      res
    );
    expect(mockUpdateMany).not.toHaveBeenCalled();
    expect(mockCreatePayment).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('rejects invalid payment amounts before opening a transaction', async () => {
    const res = response();
    await recordPayment(
      { body: { invoiceId: 'invoice-id', amount: 'not-a-number' } } as unknown as AuthRequest,
      res
    );
    expect(mockTransaction).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
