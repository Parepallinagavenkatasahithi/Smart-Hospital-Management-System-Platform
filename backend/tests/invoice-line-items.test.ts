import { parseInvoiceLineItems } from '../src/utils/invoiceLineItems';

describe('parseInvoiceLineItems', () => {
  it('normalizes valid items and computes their total', () => {
    expect(parseInvoiceLineItems([
      { description: ' Consultation ', unitPrice: '50', quantity: 2 },
      { description: 'Waived fee', unitPrice: 0 }
    ])).toEqual({
      items: [
        { description: 'Consultation', unitPrice: 50, quantity: 2, amount: 100 },
        { description: 'Waived fee', unitPrice: 0, quantity: 1, amount: 0 }
      ],
      totalAmount: 100
    });
  });

  it.each([
    undefined,
    [],
    [{ description: 'Service', unitPrice: '5 USD' }],
    [{ description: '', unitPrice: 5 }],
    [{ description: 'Service', unitPrice: -1 }],
    [{ description: 'Service', unitPrice: 5, quantity: 0 }],
    [{ description: 'Service', unitPrice: 5, quantity: 1.5 }]
  ])('rejects invalid invoice lines %j', (items) => {
    expect(parseInvoiceLineItems(items)).toBeNull();
  });
});
