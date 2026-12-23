import { getBackendAllowedOrigins } from '../src/utils/corsOptions';

describe('backend CORS origin configuration', () => {
  const originalAllowedOrigins = process.env.BACKEND_ALLOWED_ORIGINS;

  afterEach(() => {
    if (originalAllowedOrigins === undefined) {
      delete process.env.BACKEND_ALLOWED_ORIGINS;
    } else {
      process.env.BACKEND_ALLOWED_ORIGINS = originalAllowedOrigins;
    }
  });

  it('defaults to the local frontend origin', () => {
    delete process.env.BACKEND_ALLOWED_ORIGINS;

    expect(getBackendAllowedOrigins()).toEqual(['http://localhost:5173']);
  });

  it('parses and trims configured origins', () => {
    process.env.BACKEND_ALLOWED_ORIGINS = 'https://hospital.example, https://admin.example ';

    expect(getBackendAllowedOrigins()).toEqual([
      'https://hospital.example',
      'https://admin.example'
    ]);
  });
});
