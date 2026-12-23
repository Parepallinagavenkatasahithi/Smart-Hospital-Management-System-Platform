import { AuthRequest } from '../src/middleware/auth.middleware';
import { Response } from 'express';

const mockFindMany = jest.fn();
const mockCreate = jest.fn();

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    medicalRecord: { findMany: mockFindMany, create: mockCreate }
  }))
}));

import { createMedicalRecord, getMedicalRecords } from '../src/controllers/record.controller';

describe('medical record user data', () => {
  beforeEach(() => {
    mockFindMany.mockResolvedValue([]);
    mockCreate.mockResolvedValue({});
  });

  it('limits nested user fields in record reads and creation responses', async () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    } as unknown as Response;
    const request = {
      user: { userId: 'user-id', role: 'MANAGEMENT' },
      query: {}
    } as unknown as AuthRequest;

    await getMedicalRecords(request, response);
    await createMedicalRecord(
      { ...request, body: { patientId: 'patient-id', doctorId: 'doctor-id' } } as AuthRequest,
      response
    );

    const expectedUserFields = { id: true, firstName: true, lastName: true };
    const readInclude = mockFindMany.mock.calls[0][0].include;
    const createInclude = mockCreate.mock.calls[0][0].include;
    expect(readInclude.patient.include.user.select).toEqual(expectedUserFields);
    expect(readInclude.doctor.include.user.select).toEqual(expectedUserFields);
    expect(createInclude.patient.include.user.select).toEqual(expectedUserFields);
    expect(createInclude.doctor.include.user.select).toEqual(expectedUserFields);
  });
});
