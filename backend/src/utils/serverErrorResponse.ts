export const createAuthServerErrorResponse = (error: unknown) => {
  console.error('[SHMS Auth Error]:', error);
  return {
    success: false,
    error: {
      code: 'SERVER_ERROR',
      message: 'Internal Server Error'
    }
  };
};
