import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockPatientCount = jest.fn();
const mockStaffCount = jest.fn();
const mockAppointmentCount = jest.fn();
const mockInvoiceAggregate = jest.fn();
const mockBedCount = jest.fn();
const mockLabRequestCount = jest.fn();
const mockMedicineCount = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    patient: { count: mockPatientCount },
    staff: { count: mockStaffCount },
    appointment: { count: mockAppointmentCount },
    invoice: { aggregate: mockInvoiceAggregate },
    bed: { count: mockBedCount },
    labRequest: { count: mockLabRequestCount },
    medicine: { count: mockMedicineCount }
  }))
}));

import { getExecutiveAnalytics } from '../src/controllers/report.controller';

describe('executive report trends', () => {
  beforeEach(() => {
    mockPatientCount.mockResolvedValue(0);
    mockStaffCount.mockResolvedValue(0);
    mockAppointmentCount.mockResolvedValue(0);
    mockInvoiceAggregate.mockResolvedValue({ _sum: { paidAmount: 0 } });
    mockBedCount.mockResolvedValue(0);
    mockLabRequestCount.mockResolvedValue(0);
    mockMedicineCount.mockResolvedValue(0);
  });

  it('does not report fabricated monthly trend values', async () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;

    await getExecutiveAnalytics({} as AuthRequest, response);

    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ monthlyTrends: [] }) })
    );
  });
});
