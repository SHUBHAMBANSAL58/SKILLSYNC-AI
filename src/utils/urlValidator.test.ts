import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeExternalHttpUrl, computeDeterministicDigest } from './urlValidator.ts';

describe('URL Validator & Deterministic Digest', () => {
  it('accepts valid https and http URLs', () => {
    assert.equal(sanitizeExternalHttpUrl('https://github.com/octocat/hello-world'), 'https://github.com/octocat/hello-world');
    assert.equal(sanitizeExternalHttpUrl('http://localhost:3000/demo'), 'http://localhost:3000/demo');
  });

  it('rejects javascript:, data:, and malformed URLs with safe fallback', () => {
    assert.equal(sanitizeExternalHttpUrl('javascript:alert(1)', 'https://skillsync.ai'), 'https://skillsync.ai');
    assert.equal(sanitizeExternalHttpUrl('data:text/html,<script>alert(1)</script>', 'https://skillsync.ai'), 'https://skillsync.ai');
    assert.equal(sanitizeExternalHttpUrl('not a valid url', 'https://skillsync.ai'), 'https://skillsync.ai');
    assert.equal(sanitizeExternalHttpUrl('   ', 'https://skillsync.ai'), 'https://skillsync.ai');
  });

  it('produces consistent 0x-prefixed 32-hex-char digests for identical payloads', () => {
    const d1 = computeDeterministicDigest('user-001|94|TypeScript:94');
    const d2 = computeDeterministicDigest('user-001|94|TypeScript:94');
    const d3 = computeDeterministicDigest('user-001|95|TypeScript:95');

    assert.equal(d1, d2);
    assert.notEqual(d1, d3);
    assert.match(d1, /^0x[0-9a-f]{32}$/);
  });
});
