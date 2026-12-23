const LOCAL_FRONTEND_ORIGIN = 'http://localhost:5173';

export const getBackendAllowedOrigins = (): string[] => {
  const configuredOrigins = process.env.BACKEND_ALLOWED_ORIGINS;
  if (!configuredOrigins) {
    return [LOCAL_FRONTEND_ORIGIN];
  }

  const origins = configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return origins.length > 0 ? origins : [LOCAL_FRONTEND_ORIGIN];
};
