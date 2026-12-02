import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleApiRequest, resetRateLimiterForTests } from './geminiHandler.ts';

function createMockReq(method: string, url: string, body?: unknown, headers: Record<string, string> = {}): IncomingMessage {
  const req = new EventEmitter() as any;
  req.method = method;
  req.url = url;
  req.headers = headers;
  req.socket = { remoteAddress: headers['x-test-ip'] || '127.0.0.1' };
  if (body !== undefined) {
    req.body = body;
  } else {
    req.readableEnded = true;
  }
  return req as IncomingMessage;
}

function createMockRes() {
  const headers: Record<string, string> = {};
  let rawBody = '';
  const res = {
    statusCode: 200,
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = v;
    },
    end(chunk?: string) {
      if (chunk) rawBody += chunk;
    },
  } as unknown as ServerResponse;

  return {
    res,
    headers,
    getJson: () => (rawBody ? JSON.parse(rawBody) : null),
  };
}

describe('Server API Handler (/api/*)', () => {
  it('returns false for non-API requests', async () => {
    const req = createMockReq('GET', '/dashboard');
    const { res } = createMockRes();
    const handled = await handleApiRequest(req, res);
    assert.equal(handled, false);
  });

  it('serves GET /api/health with readiness status and security headers', async () => {
    const req = createMockReq('GET', '/api/health', undefined, { origin: 'http://localhost:3000' });
    const { res, headers, getJson } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 200);
    assert.equal(headers['x-content-type-options'], 'nosniff');
    assert.equal(headers['permissions-policy'], 'camera=(), microphone=(self), geolocation=()');
    assert.equal(headers['access-control-allow-origin'], 'http://localhost:3000');

    const payload = getJson();
    assert.equal(payload.ok, true);
    assert.equal(payload.status, 'healthy');
    assert.equal(payload.service, 'skillsync-ai');
  });

  it('rejects untrusted cross-origin requests with 403', async () => {
    const req = createMockReq('POST', '/api/gemini/generate', { prompt: 'hello' }, {
      origin: 'https://evil-attacker.example',
      host: 'localhost:3000',
    });
    const { res, getJson } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 403);
    assert.equal(getJson().success, false);
  });

  it('allows same-host Cloud Run origin requests dynamically', async () => {
    const req = createMockReq('GET', '/api/health', undefined, {
      origin: 'https://ais-pre-example.run.app',
      'x-forwarded-host': 'ais-pre-example.run.app',
    });
    const { res, headers } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 200);
    assert.equal(headers['access-control-allow-origin'], 'https://ais-pre-example.run.app');
  });

  it('rejects empty prompt on POST /api/gemini/generate with 400', async () => {
    resetRateLimiterForTests();
    const req = createMockReq('POST', '/api/gemini/generate', { prompt: '   ' });
    const { res, getJson } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 400);
    assert.equal(getJson().success, false);
  });

  it('rejects unsupported model IDs on POST /api/gemini/generate', async () => {
    resetRateLimiterForTests();
    const req = createMockReq('POST', '/api/gemini/generate', {
      prompt: 'Evaluate architecture',
      model: 'unapproved-external-model',
    });
    const { res, getJson } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 400);
    assert.equal(getJson().success, false);
  });

  it('rejects unknown agentRole on POST /api/agent/deliberate', async () => {
    resetRateLimiterForTests();
    const req = createMockReq('POST', '/api/agent/deliberate', {
      agentRole: 'superadmin_override',
      taskDescription: 'Review design',
    });
    const { res, getJson } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 400);
    assert.equal(getJson().success, false);
  });

  it('enforces per-IP rate limiting with 429 and Retry-After', async () => {
    resetRateLimiterForTests();
    for (let i = 0; i < 40; i++) {
      const req = createMockReq('POST', '/api/gemini/generate', { prompt: '   ' }, { 'x-test-ip': '10.0.0.99' });
      const { res } = createMockRes();
      await handleApiRequest(req, res);
      assert.equal(res.statusCode, 400);
    }

    const blockedReq = createMockReq('POST', '/api/gemini/generate', { prompt: 'hello' }, { 'x-test-ip': '10.0.0.99' });
    const { res, headers, getJson } = createMockRes();
    await handleApiRequest(blockedReq, res);
    assert.equal(res.statusCode, 429);
    assert.ok(Number(headers['retry-after']) >= 1);
    assert.equal(getJson().success, false);
    resetRateLimiterForTests();
  });

  it('returns fallback JSON evaluation on POST /api/gemini/generate when key is absent', async () => {
    resetRateLimiterForTests();
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    try {
      const req = createMockReq('POST', '/api/gemini/generate', {
        prompt: 'Evaluate "technicalScore"',
        responseMimeType: 'application/json',
      });
      const { res, getJson } = createMockRes();

      const handled = await handleApiRequest(req, res);
      assert.equal(handled, true);
      assert.equal(res.statusCode, 200);
      const data = getJson();
      assert.equal(data.success, true);
      const parsed = JSON.parse(data.text);
      assert.equal(typeof parsed.technicalScore, 'number');
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it('validates imageSize and aspectRatio on POST /api/gemini/image', async () => {
    resetRateLimiterForTests();
    const req = createMockReq('POST', '/api/gemini/image', {
      prompt: 'System topology diagram',
      imageSize: '99K',
      aspectRatio: '16:9',
    });
    const { res, getJson } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 400);
    assert.equal(getJson().success, false);
  });

  it('returns 404 on unknown /api/* route', async () => {
    const req = createMockReq('GET', '/api/does-not-exist');
    const { res, getJson } = createMockRes();

    const handled = await handleApiRequest(req, res);
    assert.equal(handled, true);
    assert.equal(res.statusCode, 404);
    assert.equal(getJson().error, 'API route not found');
  });
});
