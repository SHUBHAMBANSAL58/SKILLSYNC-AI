/**
 * In-Browser Sandboxed TypeScript/JavaScript Test Runner
 * Strips lightweight TypeScript syntax and evaluates user-submitted challenge/DSA implementations
 * against real assertions so passing/failing reflects actual submitted code.
 */

export interface SandboxTestCaseResult {
  passed: boolean;
  message: string;
  durationMs: number;
}

/**
 * Strips balanced `<...>` generic type argument lists immediately following matched identifiers.
 */
function stripBalancedGenerics(source: string, pattern: RegExp): string {
  let out = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  pattern.lastIndex = 0;

  while ((match = pattern.exec(source)) !== null) {
    const startAngle = match.index + match[0].length - 1; // points at '<'
    out += source.slice(lastIndex, startAngle);

    let depth = 0;
    let i = startAngle;
    while (i < source.length) {
      if (source[i] === '<') depth++;
      else if (source[i] === '>') {
        depth--;
        if (depth === 0) {
          i++;
          break;
        }
      }
      i++;
    }
    lastIndex = i;
    pattern.lastIndex = i;
  }

  out += source.slice(lastIndex);
  return out;
}

/**
 * Strips TypeScript parameter type annotations and return type annotations from function and method declarations.
 */
function stripFunctionSignatures(source: string): string {
  const sigPattern = /\b(?:(?:async\s+)?function\s+\w+|(?:async\s+)?(?!if\b|for\b|while\b|switch\b|catch\b|with\b|return\b|typeof\b|new\b)[A-Za-z_]\w*)\s*\(/g;
  let out = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = sigPattern.exec(source)) !== null) {
    const openParenIdx = match.index + match[0].length - 1;
    // Find matching closing parenthesis respecting nested parens and quotes
    let depthParen = 0;
    let closeParenIdx = -1;
    let quote: string | null = null;
    for (let i = openParenIdx; i < source.length; i++) {
      const ch = source[i];
      if (quote) {
        if (ch === '\\') {
          i++;
        } else if (ch === quote) {
          quote = null;
        }
        continue;
      }
      if (ch === '\'' || ch === '"' || ch === '`') {
        quote = ch;
        continue;
      }
      if (ch === '(') depthParen++;
      else if (ch === ')') {
        depthParen--;
        if (depthParen === 0) {
          closeParenIdx = i;
          break;
        }
      }
    }

    if (closeParenIdx === -1) continue;

    // Look ahead past closing paren for either `{` or `: ReturnType {`
    let after = closeParenIdx + 1;
    while (after < source.length && /\s/.test(source[after])) after++;

    let bodyBraceIdx = -1;
    if (source[after] === '{') {
      bodyBraceIdx = after;
    } else if (source[after] === ':') {
      // Scan until opening `{` of function body at angle/paren depth 0
      let angle = 0;
      let paren = 0;
      let brace = 0;
      for (let j = after + 1; j < source.length; j++) {
        const ch = source[j];
        if (ch === '<') angle++;
        else if (ch === '>') angle = Math.max(0, angle - 1);
        else if (ch === '(') paren++;
        else if (ch === ')') paren = Math.max(0, paren - 1);
        else if (ch === '{') {
          if (angle === 0 && paren === 0 && brace === 0) {
            bodyBraceIdx = j;
            break;
          }
          brace++;
        } else if (ch === '}') {
          brace = Math.max(0, brace - 1);
        } else if (ch === ';' || ch === '\n') {
          if (ch === ';') break;
        }
      }
    }

    if (bodyBraceIdx === -1) continue;

    const rawParams = source.slice(openParenIdx + 1, closeParenIdx);
    const strippedParams = stripParamTypes(rawParams);
    out += source.slice(lastIndex, openParenIdx + 1) + strippedParams + ') {';
    lastIndex = bodyBraceIdx + 1;
    sigPattern.lastIndex = lastIndex;
  }

  out += source.slice(lastIndex);
  return out;
}

/**
 * Strips common TypeScript type annotations cleanly so user snippets can execute inside Function().
 */
export function stripTypeScriptTypes(source: string): string {
  let code = source;
  // Remove interface / type declarations (single-line or multi-line blocks)
  code = code.replace(/^\s*(export\s+)?(interface|type)\s+\w+[^;{]*(\{[\s\S]*?\}|;)/gm, '');
  // Remove access modifiers inside class bodies
  code = code.replace(/\b(private|public|protected|readonly)\s+/g, '');
  // Remove standalone class field declarations like `capacity: number;`
  code = code.replace(/^\s*\w+\s*:\s*[^=;{}\n]+;\s*$/gm, '');
  // Remove balanced generic type arguments on Map<...>, Set<...>, Array<...>, function foo<...>(...)
  code = stripBalancedGenerics(code, /\bnew\s+(?:Map|Set|Array|WeakMap|WeakSet)\s*</g);
  code = stripBalancedGenerics(code, /\bfunction\s+\w+\s*</g);
  // Strip parameter types & return types across functions/methods with nested paren/generic support
  code = stripFunctionSignatures(code);
  // Remove local variable type annotations like `const results: T[] = ...` or `let x: number = 0`
  code = code.replace(
    /\b(const|let|var)\s+(\w+)\s*:\s*[^=\n;]+\s*=/g,
    '$1 $2 ='
  );
  // Remove non-null assertions `expr!` while preserving `!==` and `!=`
  code = code.replace(/([a-zA-Z0-9_)\]])!(?![=])/g, '$1');
  return code;
}

function stripParamTypes(params: string): string {
  if (!params.trim()) return params;
  // Split top-level parameters respecting parentheses/angle brackets
  const parts: string[] = [];
  let current = '';
  let depthParen = 0;
  let depthAngle = 0;
  for (let i = 0; i < params.length; i++) {
    const ch = params[i];
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
    else if (ch === '<') depthAngle++;
    else if (ch === '>') depthAngle = Math.max(0, depthAngle - 1);

    if (ch === ',' && depthParen === 0 && depthAngle === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) parts.push(current);

  return parts
    .map((param) => {
      const colonIdx = param.indexOf(':');
      if (colonIdx === -1) return param.trim();
      const beforeColon = param.slice(0, colonIdx).trim();
      // Find '=' outside type annotations at top level (if default param value exists)
      let depthP = 0;
      let depthA = 0;
      let eqIdx = -1;
      for (let i = colonIdx + 1; i < param.length; i++) {
        const ch = param[i];
        if (ch === '(') depthP++;
        else if (ch === ')') depthP = Math.max(0, depthP - 1);
        else if (ch === '<') depthA++;
        else if (ch === '>') depthA = Math.max(0, depthA - 1);
        else if (ch === '=' && param[i + 1] !== '>' && depthP === 0 && depthA === 0) {
          eqIdx = i;
          break;
        }
      }
      if (eqIdx !== -1) {
        return `${beforeColon} ${param.slice(eqIdx).trim()}`;
      }
      return beforeColon;
    })
    .join(', ');
}

function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

const MAX_SANDBOX_SOURCE_BYTES = 32 * 1024;
const SANDBOX_NOOP_CONSOLE = Object.freeze({
  log: () => {},
  warn: () => {},
  error: () => {},
});

function compileSandboxedFactory<T>(jsCode: string, exportName: string): T | null {
  if (jsCode.length > MAX_SANDBOX_SOURCE_BYTES) {
    throw new Error(`Submission exceeds maximum ${MAX_SANDBOX_SOURCE_BYTES} byte sandbox limit.`);
  }
  const factory = new Function(
    'console',
    'window',
    'document',
    'globalThis',
    'self',
    'top',
    'parent',
    'frames',
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'EventSource',
    'navigator',
    'location',
    'localStorage',
    'sessionStorage',
    'indexedDB',
    `"use strict";\n${jsCode}\nreturn typeof ${exportName} === 'function' ? ${exportName} : null;`
  );
  return factory(SANDBOX_NOOP_CONSOLE) as T | null;
}

export async function runCodingChallengeTests(
  challengeId: string,
  sourceCode: string
): Promise<SandboxTestCaseResult[]> {
  if (!sourceCode || !sourceCode.trim()) {
    return [
      {
        passed: false,
        message: 'Execution Error: Editor is empty. Please implement the required function.',
        durationMs: 0,
      },
    ];
  }

  const jsCode = stripTypeScriptTypes(sourceCode);

  if (challengeId === 'chal-1') {
    const cases = [
      { input: 'race a car', expected: true, label: '"race a car"' },
      { input: 'abca', expected: true, label: '"abca"' },
      { input: 'abc', expected: false, label: '"abc"' },
    ];
    try {
      const fn = compileSandboxedFactory<(s: string) => boolean>(jsCode, 'isAlmostPalindrome');
      if (typeof fn !== 'function') {
        return [
          {
            passed: false,
            message: 'Missing function `isAlmostPalindrome(s)` in your solution.',
            durationMs: 0,
          },
        ];
      }
      return cases.map((tc, idx) => {
        const t0 = performance.now();
        try {
          const actual = fn(tc.input);
          const durationMs = Number((performance.now() - t0).toFixed(2));
          const passed = actual === tc.expected;
          return {
            passed,
            durationMs,
            message: passed
              ? `Test Case ${idx + 1} (${tc.label}): PASSED -> returned ${JSON.stringify(actual)} (${durationMs}ms)`
              : `Test Case ${idx + 1} (${tc.label}): FAILED -> expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}`,
          };
        } catch (err: any) {
          return {
            passed: false,
            durationMs: Number((performance.now() - t0).toFixed(2)),
            message: `Test Case ${idx + 1} (${tc.label}): RUNTIME ERROR -> ${err?.message || String(err)}`,
          };
        }
      });
    } catch (err: any) {
      return [
        {
          passed: false,
          durationMs: 0,
          message: `Syntax Error: ${err?.message || String(err)}`,
        },
      ];
    }
  }

  if (challengeId === 'chal-2') {
    try {
      const fn = compileSandboxedFactory<(tasks: Array<() => Promise<string>>, limit: number) => Promise<string[]>>(
        jsCode,
        'promisePool'
      );
      if (typeof fn !== 'function') {
        return [
          {
            passed: false,
            message: 'Missing async function `promisePool(tasks, limit)` in your solution.',
            durationMs: 0,
          },
        ];
      }

      const t0 = performance.now();
      let active = 0;
      let maxObserved = 0;
      const tasks = ['t1', 't2', 't3'].map(
        (val, i) => () =>
          new Promise<string>((resolve) => {
            active++;
            maxObserved = Math.max(maxObserved, active);
            setTimeout(() => {
              active--;
              resolve(val);
            }, (3 - i) * 5);
          })
      );
      const result = await fn(tasks, 2);
      const durationMs = Number((performance.now() - t0).toFixed(2));
      const orderOk = deepEqual(result, ['t1', 't2', 't3']);
      const limitOk = maxObserved <= 2 && maxObserved >= 1;
      const passed = orderOk && limitOk;
      return [
        {
          passed,
          durationMs,
          message: passed
            ? `Test Case 1 (3 tasks, limit 2): PASSED -> [${result.join(', ')}], max concurrent = ${maxObserved} (${durationMs}ms)`
            : `Test Case 1 (3 tasks, limit 2): FAILED -> got ${JSON.stringify(result)}, max concurrent = ${maxObserved}`,
        },
      ];
    } catch (err: any) {
      return [
        {
          passed: false,
          durationMs: 0,
          message: `Error evaluating promisePool: ${err?.message || String(err)}`,
        },
      ];
    }
  }

  return [
    {
      passed: false,
      durationMs: 0,
      message: `Unknown challenge ID: ${challengeId}`,
    },
  ];
}

export function runDsaProblemTests(
  problemId: string,
  sourceCode: string
): SandboxTestCaseResult[] {
  if (!sourceCode || !sourceCode.trim()) {
    return [
      {
        passed: false,
        message: 'Execution Error: Editor is empty. Please provide your implementation.',
        durationMs: 0,
      },
    ];
  }

  const jsCode = stripTypeScriptTypes(sourceCode);

  try {
    if (problemId === 'two-sum') {
      const fn = compileSandboxedFactory<(nums: number[], target: number) => number[]>(jsCode, 'twoSum');
      if (typeof fn !== 'function') {
        return [{ passed: false, durationMs: 0, message: 'Missing function `twoSum(nums, target)`.' }];
      }
      const cases = [
        { nums: [2, 7, 11, 15], target: 9, expected: [0, 1] },
        { nums: [3, 2, 4], target: 6, expected: [1, 2] },
        { nums: [3, 3], target: 6, expected: [0, 1] },
      ];
      return cases.map((tc, idx) => {
        const t0 = performance.now();
        const actual = fn([...tc.nums], tc.target);
        const durationMs = Number((performance.now() - t0).toFixed(2));
        const passed = deepEqual(actual, tc.expected);
        return {
          passed,
          durationMs,
          message: passed
            ? `Test Case ${idx + 1} Passed: Input (nums=${JSON.stringify(tc.nums)}, target=${tc.target}) -> ${JSON.stringify(actual)} in ${durationMs}ms`
            : `Test Case ${idx + 1} Failed: Expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(actual)}`,
        };
      });
    }

    if (problemId === 'lru-cache') {
      const CacheClass = compileSandboxedFactory<new (capacity: number) => { get(k: number): number; put(k: number, v: number): void }>(
        jsCode,
        'LRUCache'
      );
      if (typeof CacheClass !== 'function') {
        return [{ passed: false, durationMs: 0, message: 'Missing class `LRUCache`.' }];
      }
      const t0 = performance.now();
      const cache = new CacheClass(2);
      cache.put(1, 1);
      cache.put(2, 2);
      const r1 = cache.get(1);
      cache.put(3, 3);
      const r2 = cache.get(2);
      cache.put(4, 4);
      const r3 = cache.get(1);
      const durationMs = Number((performance.now() - t0).toFixed(2));

      return [
        {
          passed: r1 === 1,
          durationMs,
          message: r1 === 1 ? `Test Case 1 Passed: get(1) returned 1` : `Test Case 1 Failed: Expected 1, got ${r1}`,
        },
        {
          passed: r2 === -1,
          durationMs,
          message: r2 === -1 ? `Test Case 2 Passed: evicted key 2 returned -1` : `Test Case 2 Failed: Expected -1, got ${r2}`,
        },
        {
          passed: r3 === -1,
          durationMs,
          message: r3 === -1 ? `Test Case 3 Passed: evicted key 1 returned -1` : `Test Case 3 Failed: Expected -1, got ${r3}`,
        },
      ];
    }

    if (problemId === 'invert-tree') {
      const fn = compileSandboxedFactory<(root: any) => any>(jsCode, 'invertTree');
      if (typeof fn !== 'function') {
        return [{ passed: false, durationMs: 0, message: 'Missing function `invertTree(root)`.' }];
      }
      const makeNode = (val: number, left: any = null, right: any = null) => ({ val, left, right });
      const serializeLevelOrder = (root: any): number[] => {
        if (!root) return [];
        const out: number[] = [];
        const q = [root];
        while (q.length) {
          const cur = q.shift();
          out.push(cur.val);
          if (cur.left) q.push(cur.left);
          if (cur.right) q.push(cur.right);
        }
        return out;
      };

      const t1 = makeNode(
        4,
        makeNode(2, makeNode(1), makeNode(3)),
        makeNode(7, makeNode(6), makeNode(9))
      );
      const t2 = makeNode(2, makeNode(1), makeNode(3));

      const s1 = performance.now();
      const out1 = serializeLevelOrder(fn(t1));
      const d1 = Number((performance.now() - s1).toFixed(2));

      const s2 = performance.now();
      const out2 = serializeLevelOrder(fn(t2));
      const d2 = Number((performance.now() - s2).toFixed(2));

      return [
        {
          passed: deepEqual(out1, [4, 7, 2, 9, 6, 3, 1]),
          durationMs: d1,
          message: deepEqual(out1, [4, 7, 2, 9, 6, 3, 1])
            ? `Test Case 1 Passed: Inverted tree matched [4, 7, 2, 9, 6, 3, 1] (${d1}ms)`
            : `Test Case 1 Failed: Expected [4, 7, 2, 9, 6, 3, 1], got ${JSON.stringify(out1)}`,
        },
        {
          passed: deepEqual(out2, [2, 3, 1]),
          durationMs: d2,
          message: deepEqual(out2, [2, 3, 1])
            ? `Test Case 2 Passed: Inverted tree matched [2, 3, 1] (${d2}ms)`
            : `Test Case 2 Failed: Expected [2, 3, 1], got ${JSON.stringify(out2)}`,
        },
      ];
    }

    if (problemId === 'alien-dict') {
      const fn = compileSandboxedFactory<(words: string[]) => string>(jsCode, 'alienOrder');
      if (typeof fn !== 'function') {
        return [{ passed: false, durationMs: 0, message: 'Missing function `alienOrder(words)`.' }];
      }
      const cases = [
        { words: ['wrt', 'wrf', 'er', 'ett', 'rftt'], expected: 'wertf' },
        { words: ['z', 'x'], expected: 'zx' },
      ];
      return cases.map((tc, idx) => {
        const t0 = performance.now();
        const actual = fn([...tc.words]);
        const durationMs = Number((performance.now() - t0).toFixed(2));
        const passed = actual === tc.expected;
        return {
          passed,
          durationMs,
          message: passed
            ? `Test Case ${idx + 1} Passed: Output "${actual}" (${durationMs}ms)`
            : `Test Case ${idx + 1} Failed: Expected "${tc.expected}", got ${JSON.stringify(actual)}`,
        };
      });
    }

    return [{ passed: false, durationMs: 0, message: `Unsupported problem ID: ${problemId}` }];
  } catch (err: any) {
    return [
      {
        passed: false,
        durationMs: 0,
        message: `Compilation / Runtime Error: ${err?.message || String(err)}`,
      },
    ];
  }
}
