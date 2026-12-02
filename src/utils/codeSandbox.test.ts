import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  runCodingChallengeTests,
  runDsaProblemTests,
  stripTypeScriptTypes,
} from './codeSandbox';
import { INITIAL_CHALLENGES } from './initialData';

describe('Sandboxed Code Runner', () => {
  it('strips TypeScript parameter, return, and generic annotations cleanly', () => {
    const js = stripTypeScriptTypes(
      `function add(a: number, b: number): number { const map = new Map<number, number>(); return a + b; }`
    );
    assert.ok(!js.includes(': number'));
    assert.ok(!js.includes('<number, number>'));
  });

  it('passes valid challenge starter solutions and fails broken implementations', async () => {
    const chal1Results = await runCodingChallengeTests('chal-1', INITIAL_CHALLENGES[0].starterCode);
    assert.equal(chal1Results.length, 3);
    assert.equal(chal1Results.every((r) => r.passed), true);

    const brokenChal1 = await runCodingChallengeTests(
      'chal-1',
      `function isAlmostPalindrome(s: string): boolean { return false; }`
    );
    assert.equal(brokenChal1.some((r) => !r.passed), true);

    const syntaxErrorChal1 = await runCodingChallengeTests(
      'chal-1',
      `function isAlmostPalindrome(s: string) { return (((;`
    );
    assert.equal(syntaxErrorChal1[0].passed, false);

    const chal2Results = await runCodingChallengeTests('chal-2', INITIAL_CHALLENGES[1].starterCode);
    assert.equal(chal2Results.length, 1);
    assert.equal(chal2Results[0].passed, true);
  });

  it('executes DSA solutions accurately and detects stub failures', () => {
    const twoSumPass = runDsaProblemTests(
      'two-sum',
      `function twoSum(nums: number[], target: number): number[] {
        const map = new Map<number, number>();
        for (let i = 0; i < nums.length; i++) {
          const complement = target - nums[i];
          if (map.has(complement)) return [map.get(complement)!, i];
          map.set(nums[i], i);
        }
        return [];
      }`
    );
    assert.equal(twoSumPass.every((r) => r.passed), true);

    const twoSumFail = runDsaProblemTests(
      'two-sum',
      `function twoSum(nums: number[], target: number): number[] { return [0, 0]; }`
    );
    assert.equal(twoSumFail.every((r) => r.passed), false);

    const lruPass = runDsaProblemTests(
      'lru-cache',
      `class LRUCache {
        private capacity: number;
        private map: Map<number, number>;
        constructor(capacity: number) { this.capacity = capacity; this.map = new Map(); }
        get(key: number): number {
          if (!this.map.has(key)) return -1;
          const val = this.map.get(key)!;
          this.map.delete(key);
          this.map.set(key, val);
          return val;
        }
        put(key: number, value: number): void {
          if (this.map.has(key)) this.map.delete(key);
          else if (this.map.size >= this.capacity) {
            const oldestKey = this.map.keys().next().value;
            if (oldestKey !== undefined) this.map.delete(oldestKey);
          }
          this.map.set(key, value);
        }
      }`
    );
    assert.equal(lruPass.every((r) => r.passed), true);

    const alienPass = runDsaProblemTests(
      'alien-dict',
      `function alienOrder(words: string[]): string {
        const adj = new Map<string, Set<string>>();
        const inDegree = new Map<string, number>();
        for (const word of words) {
          for (const ch of word) {
            if (!adj.has(ch)) adj.set(ch, new Set());
            if (!inDegree.has(ch)) inDegree.set(ch, 0);
          }
        }
        for (let i = 0; i < words.length - 1; i++) {
          const w1 = words[i];
          const w2 = words[i + 1];
          if (w1.length > w2.length && w1.startsWith(w2)) return '';
          for (let j = 0; j < Math.min(w1.length, w2.length); j++) {
            if (w1[j] !== w2[j]) {
              if (!adj.get(w1[j])!.has(w2[j])) {
                adj.get(w1[j])!.add(w2[j]);
                inDegree.set(w2[j], (inDegree.get(w2[j]) || 0) + 1);
              }
              break;
            }
          }
        }
        const q: string[] = [];
        for (const [ch, deg] of inDegree.entries()) if (deg === 0) q.push(ch);
        let order = '';
        while (q.length) {
          const curr = q.shift()!;
          order += curr;
          for (const nxt of adj.get(curr)!) {
            inDegree.set(nxt, inDegree.get(nxt)! - 1);
            if (inDegree.get(nxt) === 0) q.push(nxt);
          }
        }
        return order.length === inDegree.size ? order : '';
      }`
    );
    assert.equal(alienPass.every((r) => r.passed), true);
  });

  it('shadows ambient browser globals and rejects oversized submissions', async () => {
    const isolationProbe = runDsaProblemTests(
      'two-sum',
      `function twoSum(nums: number[], target: number): number[] {
        if (typeof localStorage !== 'undefined' || typeof window !== 'undefined' || typeof fetch !== 'undefined') {
          return [-1, -1];
        }
        return [0, 1];
      }`
    );
    assert.equal(isolationProbe[0].passed, true);

    const oversized = `function isAlmostPalindrome(s: string): boolean { return true; }\n// ${'a'.repeat(34_000)}`;
    const sizeRes = await runCodingChallengeTests('chal-1', oversized);
    assert.equal(sizeRes[0].passed, false);
    assert.match(sizeRes[0].message, /maximum/i);
  });
});
