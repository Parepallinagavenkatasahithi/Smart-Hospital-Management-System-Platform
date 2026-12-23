export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface ParsedInvoiceItems {
  items: InvoiceLineItem[];
  totalAmount: number;
}

export const parseInvoiceLineItems = (value: unknown): ParsedInvoiceItems | null => {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }

  const items: InvoiceLineItem[] = [];
  for (const candidate of value) {
    if (candidate === null || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return null;
    }

    const item = candidate as Record<string, unknown>;
    const description = typeof item.description === 'string' ? item.description.trim() : '';
    const quantity = item.quantity === undefined ? 1 : item.quantity;
    const unitPrice = typeof item.unitPrice === 'number'
      ? item.unitPrice
      : typeof item.unitPrice === 'string' && item.unitPrice.trim() !== ''
        ? Number(item.unitPrice)
        : Number.NaN;

    if (!description
      || typeof quantity !== 'number'
      || !Number.isSafeInteger(quantity)
      || quantity <= 0
      || !Number.isFinite(unitPrice)
      || unitPrice < 0) {
      return null;
    }

    const amount = unitPrice * quantity;
    if (!Number.isFinite(amount)) {
      return null;
    }

    items.push({ description, quantity, unitPrice, amount });
  }

  const totalAmount = items.reduce((total, item) => total + item.amount, 0);
  return Number.isFinite(totalAmount) ? { items, totalAmount } : null;
};
