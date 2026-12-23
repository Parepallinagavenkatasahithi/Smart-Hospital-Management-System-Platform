import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import { parseMedicineCatalogInput } from '../utils/medicineCatalogInput';

const prisma = new PrismaClient();

export const getMedicines = async (req: AuthRequest, res: Response) => {
  try {
    const search = req.query.search as string;
    const category = req.query.category as string;

    const where: any = {};
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { genericName: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } }
      ];
    }

    const medicines = await prisma.medicine.findMany({
      where,
      include: { batches: true },
      orderBy: { name: 'asc' }
    });

    return res.status(200).json({ success: true, data: medicines });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
  }
};

export const addMedicine = async (req: AuthRequest, res: Response) => {
  try {
    const { name, genericName, category, manufacturer, unitPrice, totalStock, reorderLevel } = req.body;
    const inventoryInput = parseMedicineCatalogInput({ unitPrice, totalStock, reorderLevel });
    if (typeof name !== 'string' || name.trim() === ''
      || typeof category !== 'string' || category.trim() === ''
      || !inventoryInput) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_MEDICINE', message: 'Valid medicine name, category, price, and stock values are required' }
      });
    }

    const medicine = await prisma.medicine.create({
      data: {
        code: `MED-${Date.now()}`,
        name: name.trim(),
        genericName,
        category: category.trim(),
        manufacturer,
        ...inventoryInput
      }
    });

    return res.status(201).json({ success: true, data: medicine });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
  }
};
