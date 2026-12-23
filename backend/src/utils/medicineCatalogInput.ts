export interface MedicineCatalogInput {
  unitPrice: number;
  totalStock: number;
  reorderLevel: number;
}

const parseNumber = (value: unknown): number | undefined => {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string' && value.trim() !== '') {
    return Number(value);
  }

  return undefined;
};

const parseInteger = (value: unknown, defaultValue: number): number | undefined => {
  if (value === undefined) {
    return defaultValue;
  }

  const parsed = parseNumber(value);
  return parsed !== undefined && Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : undefined;
};

export const parseMedicineCatalogInput = (value: unknown): MedicineCatalogInput | null => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }

  const input = value as Record<string, unknown>;
  const unitPrice = parseNumber(input.unitPrice);
  const totalStock = parseInteger(input.totalStock, 0);
  const reorderLevel = parseInteger(input.reorderLevel, 20);

  if (unitPrice === undefined || !Number.isFinite(unitPrice) || unitPrice < 0
    || totalStock === undefined || reorderLevel === undefined) {
    return null;
  }

  return { unitPrice, totalStock, reorderLevel };
};
