export interface Pagination {
  page: number;
  limit: number;
  skip: number;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

const parsePositiveInteger = (value: unknown): number | undefined => {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
};

export const parsePagination = (pageValue: unknown, limitValue: unknown): Pagination => {
  const page = parsePositiveInteger(pageValue) ?? DEFAULT_PAGE;
  const requestedLimit = parsePositiveInteger(limitValue) ?? DEFAULT_LIMIT;
  const limit = Math.min(requestedLimit, MAX_LIMIT);

  return { page, limit, skip: (page - 1) * limit };
};
