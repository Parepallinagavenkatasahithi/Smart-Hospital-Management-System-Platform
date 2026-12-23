import express from 'express';
import { request } from 'http';
import { AddressInfo } from 'net';
import { jsonBodyParser } from '../src/middleware/jsonBodyParser';

describe('JSON request body size limit', () => {
  let server: ReturnType<ReturnType<typeof express>['listen']> | undefined;

  beforeAll(async () => {
    const app = express();
    app.use(jsonBodyParser);
    app.post('/test', (_req, res) => res.sendStatus(204));

    const testServer = app.listen(0);
    server = testServer;
    await new Promise<void>((resolve) => testServer.once('listening', resolve));
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => error ? reject(error) : resolve());
      });
    }
  });

  const postBody = async (body: string): Promise<number | undefined> => {
    if (!server) {
      throw new Error('Test server did not start');
    }

    const address = server.address() as AddressInfo;
    return new Promise((resolve, reject) => {
      const requestHandler = request({
        hostname: '127.0.0.1',
        port: address.port,
        path: '/test',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, (res) => resolve(res.statusCode));

      requestHandler.on('error', reject);
      requestHandler.end(body);
    });
  };

  it('accepts JSON bodies below the limit', async () => {
    expect(await postBody(JSON.stringify({ value: 'ok' }))).toBe(204);
  });

  it('rejects JSON bodies above the limit', async () => {
    const body = JSON.stringify({ value: 'x'.repeat(110000) });

    expect(await postBody(body)).toBe(413);
  });
});
