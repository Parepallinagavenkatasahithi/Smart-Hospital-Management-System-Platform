import { parseMedicineCatalogInput } from '../src/utils/medicineCatalogInput';

describe('parseMedicineCatalogInput', () => {
  it('uses inventory defaults and converts numeric strings', () => {
    expect(parseMedicineCatalogInput({ unitPrice: '0', totalStock: '3' })).toEqual({
      unitPrice: 0,
      totalStock: 3,
      reorderLevel: 20
    });
  });

  it.each([
    { unitPrice: '3 USD' },
    { unitPrice: -1 },
    { unitPrice: Infinity },
    { unitPrice: 2, totalStock: -1 },
    { unitPrice: 2, totalStock: 1.5 },
    { unitPrice: 2, reorderLevel: 'abc' },
    { unitPrice: 2, reorderLevel: -1 }
  ])('rejects invalid catalog values %j', (input) => {
    expect(parseMedicineCatalogInput(input)).toBeNull();
  });
});
