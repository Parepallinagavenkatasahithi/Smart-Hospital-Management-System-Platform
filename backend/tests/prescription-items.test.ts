import { parsePrescriptionItems } from '../src/utils/prescriptionItems';

describe('parsePrescriptionItems', () => {
  it('trims and normalizes required medication details', () => {
    expect(parsePrescriptionItems([{
      medicineId: ' medicine-1 ',
      dosage: ' 1 tablet ',
      frequency: ' twice daily ',
      duration: ' 5 days ',
      instructions: ' with food '
    }])).toEqual([{
      medicineId: 'medicine-1',
      dosage: '1 tablet',
      frequency: 'twice daily',
      duration: '5 days',
      instructions: 'with food'
    }]);
  });

  it.each([
    undefined,
    [],
    [null],
    [{ medicineId: 'med-1', dosage: '1 tablet', frequency: 'daily' }],
    [{ medicineId: ' ', dosage: '1 tablet', frequency: 'daily', duration: '5 days' }],
    [{ medicineId: 'med-1', dosage: '1 tablet', frequency: 'daily', duration: '5 days', instructions: 1 }]
  ])('rejects invalid prescription items %j', (items) => {
    expect(parsePrescriptionItems(items)).toBeNull();
  });
});
