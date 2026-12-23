import { parsePagination } from '../src/utils/pagination';

describe('parsePagination', () => {
  it('uses defaults for missing or invalid values', () => {
    expect(parsePagination(undefined, '0')).toEqual({ page: 1, limit: 20, skip: 0 });
    expect(parsePagination('-2', '20abc')).toEqual({ page: 1, limit: 20, skip: 0 });
  });

  it('caps page size to 100 and calculates the offset', () => {
    expect(parsePagination('3', '1000')).toEqual({ page: 3, limit: 100, skip: 200 });
  });

  it('falls back for unsafe integer values', () => {
    expect(parsePagination('9007199254740992', '50')).toEqual({ page: 1, limit: 50, skip: 0 });
  });
});
