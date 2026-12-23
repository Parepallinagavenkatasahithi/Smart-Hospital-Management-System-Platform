import { parsePaymentAmount } from '../src/utils/paymentAmount';

describe('parsePaymentAmount', () => {
  it('accepts numeric and decimal string payments up to the balance', () => {
    expect(parsePaymentAmount(10, 10)).toBe(10);
    expect(parsePaymentAmount('2.50', 10)).toBe(2.5);
  });

  it.each([undefined, '', 'not-a-number', 0, -1, Infinity, NaN])(
    'rejects invalid payment amount %s',
    (amount) => {
      expect(parsePaymentAmount(amount, 10)).toBeNull();
    }
  );

  it('rejects payments that exceed or have no outstanding balance', () => {
    expect(parsePaymentAmount(10.01, 10)).toBeNull();
    expect(parsePaymentAmount(1, 0)).toBeNull();
  });
});
