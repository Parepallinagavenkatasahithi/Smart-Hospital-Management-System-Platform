export interface PrescriptionItemInput {
  medicineId: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export const parsePrescriptionItems = (value: unknown): PrescriptionItemInput[] | null => {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }

  const parsedItems: PrescriptionItemInput[] = [];
  for (const candidate of value) {
    if (candidate === null || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return null;
    }

    const item = candidate as Record<string, unknown>;
    const medicineId = typeof item.medicineId === 'string' ? item.medicineId.trim() : '';
    const dosage = typeof item.dosage === 'string' ? item.dosage.trim() : '';
    const frequency = typeof item.frequency === 'string' ? item.frequency.trim() : '';
    const duration = typeof item.duration === 'string' ? item.duration.trim() : '';

    if (!medicineId || !dosage || !frequency || !duration
      || (item.instructions !== undefined && typeof item.instructions !== 'string')) {
      return null;
    }

    parsedItems.push({
      medicineId,
      dosage,
      frequency,
      duration,
      instructions: typeof item.instructions === 'string' && item.instructions.trim()
        ? item.instructions.trim()
        : undefined
    });
  }

  return parsedItems;
};
