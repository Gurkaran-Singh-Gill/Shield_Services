import { describe, it, expect, vi } from 'vitest';
import { createProtectMiddleware } from '../protect.middleware';
import type { IProtectionService, RateLimitResult } from '@shield-service/core';
import { ProtectionError } from '@shield-service/core';
import type { Request, Response, NextFunction } from 'express';

describe('createProtectMiddleware', () => {
  const securityHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  };

  const createMockReqRes = (ip = '127.0.0.1', path = '/test') => {
    const req = { ip, path } as unknown as Request;
    const headers: Record<string, string> = {};
    let status = 200;
    let jsonBody: unknown = null;

    const res = {
      setHeader: (key: string, value: string) => {
        headers[key] = value;
      },
      status: (code: number) => {
        status = code;
        return res;
      },
      json: (body: unknown) => {
        jsonBody = body;
        return res;
      },
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    return { req, res, next, headers, getStatus: () => status, getJsonBody: () => jsonBody };
  };

  it('sets security headers and rate limit headers on successful request', async () => {
    const mockProtection: IProtectionService = {
      getSecurityHeaders: () => securityHeaders,
      checkRateLimit: async (): Promise<RateLimitResult> => ({
        allowed: true,
        limit: 100,
        remaining: 99,
        resetAt: 1700000000000,
      }),
    };

    const middleware = createProtectMiddleware(mockProtection);
    const { req, res, next, headers } = createMockReqRes();

    await middleware(req, res, next);

    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['X-RateLimit-Limit']).toBe('100');
    expect(headers['X-RateLimit-Remaining']).toBe('99');
    expect(headers['X-RateLimit-Reset']).toBe('1700000000');
    expect(next).toHaveBeenCalled();
  });

  it('sets 429 status and Retry-After header when rate limit is exceeded', async () => {
    const mockProtection: IProtectionService = {
      getSecurityHeaders: () => securityHeaders,
      checkRateLimit: async () => {
        throw new ProtectionError('RATE_LIMIT_EXCEEDED', 'Too many requests', {
          retryAfterMs: 5000,
          limit: 10,
          remaining: 0,
          resetAt: 1700000000000,
        });
      },
    };

    const middleware = createProtectMiddleware(mockProtection);
    const { req, res, next, headers, getStatus, getJsonBody } = createMockReqRes();

    await middleware(req, res, next);

    expect(getStatus()).toBe(429);
    expect(headers['Retry-After']).toBe('5');
    expect(headers['X-RateLimit-Limit']).toBe('10');
    expect(headers['X-RateLimit-Remaining']).toBe('0');
    expect(getJsonBody()).toEqual({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests',
        retryAfterMs: 5000,
      },
    });
    expect(next).not.toHaveBeenCalled();
  });
});
