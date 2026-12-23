import { Request, Response } from 'express';
import { register } from '../src/controllers/auth.controller';

describe('Public account registration', () => {
  const createResponse = () => {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    return response as unknown as Response;
  };

  it('rejects requests without an email or password', async () => {
    const response = createResponse();

    await register({ body: { email: 'patient@example.com' } } as Request, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      error: { code: 'BAD_REQUEST', message: 'Email and password are required' }
    });
  });

  it('rejects attempts to register a privileged account', async () => {
    const response = createResponse();

    await register({
      body: { email: 'admin@example.com', password: 'a-strong-password', role: 'ADMIN' }
    } as Request, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      error: { code: 'INVALID_ROLE', message: 'Public registration is limited to patient accounts' }
    });
  });
});
