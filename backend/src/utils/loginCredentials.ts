export interface LoginCredentials {
  email: string;
  password: string;
}

export const parseLoginCredentials = (value: unknown): LoginCredentials | null => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }

  const credentials = value as Record<string, unknown>;
  if (typeof credentials.email !== 'string'
    || credentials.email.trim().length === 0
    || typeof credentials.password !== 'string'
    || credentials.password.length === 0) {
    return null;
  }

  return { email: credentials.email.trim(), password: credentials.password };
};
