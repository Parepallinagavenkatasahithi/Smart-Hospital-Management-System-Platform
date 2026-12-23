import { createAuthServerErrorResponse } from '../src/utils/serverErrorResponse';

describe('auth server error responses', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs the internal error and returns a generic client response', () => {
    const error = new Error('database details and patient data');
    const logError = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(createAuthServerErrorResponse(error)).toEqual({
      success: false,
      error: { code: 'SERVER_ERROR', message: 'Internal Server Error' }
    });
    expect(logError).toHaveBeenCalledWith('[SHMS Auth Error]:', error);
  });
});
