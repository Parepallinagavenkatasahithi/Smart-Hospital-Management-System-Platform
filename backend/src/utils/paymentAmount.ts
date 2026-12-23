export const parsePaymentAmount = (value: unknown, outstandingAmount: number): number | null => {
  const amount = typeof value === 'number'
    ? value
    : typeof value === 'string' && value.trim() !== ''
      ? Number(value)
      : Number.NaN;

  if (!Number.isFinite(amount)
    || amount <= 0
    || !Number.isFinite(outstandingAmount)
    || outstandingAmount <= 0
    || amount > outstandingAmount) {
    return null;
  }

  return amount;
};
