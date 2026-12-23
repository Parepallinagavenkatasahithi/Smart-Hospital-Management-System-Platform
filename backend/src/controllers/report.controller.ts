import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getExecutiveAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalRevenueObj,
      totalBeds,
      occupiedBeds,
      pendingLabRequests,
      lowStockMedicines
    ] = await Promise.all([
      prisma.patient.count(),
      prisma.staff.count({ where: { user: { role: 'DOCTOR' } } }),
      prisma.appointment.count(),
      prisma.invoice.aggregate({ _sum: { paidAmount: true } }),
      prisma.bed.count(),
      prisma.bed.count({ where: { status: 'OCCUPIED' } }),
      prisma.labRequest.count({ where: { status: { in: ['ORDERED', 'PENDING', 'SAMPLE_COLLECTED', 'PROCESSING'] } } }),
      prisma.medicine.count({ where: { totalStock: { lte: 25 } } })
    ]);

    const revenue = totalRevenueObj._sum.paidAmount || 0;
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        revenue,
        totalBeds,
        occupiedBeds,
        occupancyRate,
        pendingLabRequests,
        lowStockMedicines,
        monthlyTrends: []
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
  }
};
