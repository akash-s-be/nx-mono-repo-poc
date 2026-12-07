import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, requestClient } from './api-client.js';

describe('requestClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns typed JSON for a successful response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(
      requestClient<{ id: number }>('https://example.test/item'),
    ).resolves.toEqual({ id: 1 });
  });

  it('throws ApiError for an unsuccessful response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 503 }),
    );

    const error = await requestClient('https://example.test/unavailable').catch(
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(503);
  });
});
