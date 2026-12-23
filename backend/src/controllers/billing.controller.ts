import { Response } from 'express';
import { PrismaClient, InvoiceStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getInvoices = async (req: AuthRequest, res: Response) => {
  try {
    const patientId = req.query.patientId as string;
    const status = req.query.status as string;

    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;

    if (req.user?.role === 'PATIENT') {
      const p = await prisma.patient.findUnique({ where: { userId: req.user.userId } });
      if (p) where.patientId = p.id;
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        patient: { include: { user: true } },
        items: true,
        payments: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({ success: true, data: invoices });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
  }
};

export const createInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const { patientId, items, dueDate } = req.body;

    const totalAmount = items.reduce((sum: number, item: any) => sum + (item.unitPrice * (item.quantity || 1)), 0);
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNo: `INV-${Date.now()}`,
        patientId,
        totalAmount,
        finalAmount: totalAmount,
        paidAmount: 0,
        status: InvoiceStatus.PENDING,
        dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 14 * 86400000),
        items: {
          create: items.map((item: any) => ({
            description: item.description,
            quantity: item.quantity || 1,
            unitPrice: parseFloat(item.unitPrice),
            amount: parseFloat(item.unitPrice) * (item.quantity || 1)
          }))
        }
      },
      include: { items: true }
    });

    return res.status(201).json({ success: true, data: invoice });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
  }
};

export const recordPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { invoiceId, amount, paymentMethod } = req.body;
    const paymentAmount = Number(amount);
    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Payment amount must be a positive number' } });
    }

    const result = await prisma.$transaction(async (transaction) => {
      const invoice = await transaction.invoice.findUnique({ where: { id: invoiceId } });
      if (!invoice) return { kind: 'not-found' as const };

      const newPaidAmount = invoice.paidAmount + paymentAmount;
      if (newPaidAmount > invoice.finalAmount) return { kind: 'exceeds-balance' as const };

      const newStatus = newPaidAmount >= invoice.finalAmount ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID;
      const updated = await transaction.invoice.updateMany({
        where: { id: invoiceId, paidAmount: invoice.paidAmount },
        data: { paidAmount: { increment: paymentAmount }, status: newStatus }
      });
      if (updated.count === 0) return { kind: 'concurrent-update' as const };

      const payment = await transaction.payment.create({
        data: {
          receiptNo: `RCP-${Date.now()}`,
          invoiceId,
          amount: paymentAmount,
          paymentMethod: paymentMethod || 'CASH'
        }
      });
      return { kind: 'created' as const, payment };
    });

    if (result.kind === 'not-found') {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Invoice not found' } });
    }
    if (result.kind === 'exceeds-balance') {
      return res.status(400).json({ success: false, error: { code: 'PAYMENT_EXCEEDS_BALANCE', message: 'Payment exceeds the invoice balance' } });
    }
    if (result.kind === 'concurrent-update') {
      return res.status(409).json({ success: false, error: { code: 'PAYMENT_CONFLICT', message: 'Invoice was updated by another payment; retry the request' } });
    }

    return res.status(201).json({ success: true, data: result.payment });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
  }
};
