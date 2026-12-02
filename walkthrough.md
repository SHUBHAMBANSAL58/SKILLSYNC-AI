# Security Summary

**Reviewed Files**: 75 (`src/`, `server/`, `vite.config.ts`, `firestore.rules`, `package.json`, `metadata.json`)
**Issues Resolved**: 8

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unrestricted AI Model & Schema Input | `server/geminiHandler.ts` | 295 | `/api/gemini/generate`, `/api/gemini/chat`, and `/api/gemini/image` accepted arbitrary model strings, oversized `systemInstruction` inputs, and unvalidated `responseSchema` payloads without rate limiting. | High | Fixed | Enforced explicit allowlists (`ALLOWED_TEXT_MODELS`, `ALLOWED_IMAGE_MODELS`, `ALLOWED_RESPONSE_MIMES`), bounded `systemInstruction` (`<= 4000` chars), dropped arbitrary `responseSchema` passthrough, and added per-IP sliding-window rate limiting (`40 req / 60s`). |
| Unbounded Body Buffering & Weak Origin Validation | `server/geminiHandler.ts` | 76 | `parseBody` continued reading streams without checking `Content-Length` or destroying oversized sockets, and non-matching cross-origin `Origin` headers were not explicitly denied with HTTP `403`. | Medium | Fixed | Added early `Content-Length` rejection (`413`), immediate `req.destroy()` above `1 MB`, and explicit `403` denial for disallowed cross-origin `Origin` headers while allowing matching `Host`/`X-Forwarded-Host` and `APP_URL`. |
| Delimiter Escaping in Agent Prompts | `server/geminiHandler.ts` | 517 | User-controlled `projectContext` and `taskDescription` could inject closing boundary tags and override agent role system instructions. | Medium | Fixed | Neutralized boundary tag patterns (`</?untrusted_*>`) and wrapped inputs in `<untrusted_context>` and `<untrusted_task>` tags with explicit untrusted-data handling instructions, alongside expanded delimiter/role-tag checks in `auditPromptSecurity` (`src/services/multiLlmRouter.ts`). |
| Missing HTTP Security Headers | `vite.config.ts` | 9 | Vite dev/preview middleware responses lacked baseline click/sniffing protection headers on page and asset responses. | Low | Fixed | Added `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` on all middleware responses (preserving iframe embedding compatibility). |
| In-Browser Code Evaluation Ambient Globals | `src/utils/codeSandbox.ts` | 221 | Coding challenge and DSA submissions evaluated via `new Function(...)` could access browser ambient globals (`window`, `document`, `fetch`, `localStorage`) and lacked a source size cap. | Medium | Fixed | Added `compileSandboxedFactory` enforcing a `32 KB` submission cap, strict mode, frozen no-op `console`, and lexical shadowing of `window`, `document`, `globalThis`, `self`, `top`, `parent`, `frames`, `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator`, `location`, `localStorage`, `sessionStorage`, and `indexedDB` to `undefined`. |
| Unvalidated File Uploads | `src/components/resume/ResumeLab.tsx`, `src/components/nova/NovaVisionModal.tsx` | 118, 57 | File pickers did not enforce client-side MIME/extension allowlists or `5 MB` size limits before reading files into memory or previewing them. | Medium | Fixed | Enforced `.pdf/.doc/.docx/.txt/.md` extension and `5 MB` caps in `ResumeLab`, and enforced `image/png`, `image/jpeg`, `image/webp`, `image/gif` MIME checks plus `5 MB` limits and `data:image/` verification in `NovaVisionModal`, surfacing accessible `role="alert"` banners on rejection. |
| Unvalidated External Links | `src/components/portfolio/ProjectStudio.tsx`, `src/components/progress/CareerModulesView.tsx`, `src/components/interview/InterviewArena.tsx`, `src/components/interview/ScheduleInterviewModal.tsx` | 500, 252, 445, 515 | Dynamic or fallback anchor `href` attributes rendered repository, learning resource, or calendar URLs directly without `http:`/`https:` protocol checks and `noopener noreferrer` isolation. | Medium | Fixed | Routed every dynamic external anchor through `sanitizeExternalHttpUrl(...)` (`src/utils/urlValidator.ts`), enforced `rel="noopener noreferrer"`, and replaced the empty `href="#"` calendar fallback with non-interactive status text. |
| Over-Permissive Shared Firestore Collection Rules | `firestore.rules` | 113 | `peerGroups`, `agentWorkflows`, and `auditLogs` lacked document ID validation or creator/owner/UID equality checks on creates, reads, or mutations. | High | Fixed | Enforced `isValidId(...)` (`^[a-zA-Z0-9_-]{1,128}$`) plus `creatorId == request.auth.uid`, `ownerId == request.auth.uid`, and `uid == request.auth.uid` checks in local `firestore.rules` (production deployment via `deploy_firebase` awaits explicit user confirmation). |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server/geminiHandler.ts`, `.env.example` | `GEMINI_API_KEY` is read exclusively server-side via `process.env.GEMINI_API_KEY` with no `VITE_` client exposure and clean `.gitignore` exclusion. |
| OAuth Token Handling | `src/services/calendarSyncService.ts`, `src/services/firebaseService.ts` | Google Calendar OAuth access tokens remain strictly in memory (`getGoogleAccessToken()`) with zero `localStorage`/`sessionStorage` token persistence. |
| Prompt Injection Guard | `src/services/multiLlmRouter.ts` | `auditPromptSecurity` blocks instruction overrides, role-header impersonation, system-prompt extraction, and model delimiter injections before execution when `requireZeroInjection` is enabled. |
| External URL Allowlisting | `src/utils/urlValidator.ts` | `sanitizeExternalHttpUrl` parses candidate links via `new URL()` and rejects `javascript:`, `data:`, `vbscript:`, `file:`, and malformed schemes in favor of safe HTTPS fallbacks. |
| Unused Package Surface | `package.json` | Removed unused `firebase-admin`, `express`, `dotenv`, and `@types/express` dependencies, eliminating six transitive advisories including `cross-spawn`. |

---

## PoC Verification

### 1. Unsupported Model, Disallowed Cross-Origin Request & Rate-Limit Abuse
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing API Allowlist, CORS Restriction & Rate Limiting |
| Impact | High |
| Affected File | `server/geminiHandler.ts:234` |
| Test Scenario | `POST /api/gemini/generate` with `Origin: https://evil.example`, `model: "untrusted-model"`, or >40 requests within 60 seconds |

#### How It Was Fixed
Added explicit model/MIME allowlists, a sliding-window per-IP rate limiter (`RATE_LIMIT_MAX_REQUESTS = 40`), `1 MB` payload destruction in `parseBody`, and strict `isAllowedCorsOrigin(origin, req)` enforcement.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Incoming request arrives at `handleApiRequest` (`server/geminiHandler.ts:228`) | Path `/api/*` matched |
| 2 | `isAllowedCorsOrigin(rawOrigin, req)` evaluates `Origin: https://evil.example` (`server/geminiHandler.ts:235-239`) | Returns HTTP `403` JSON error |
| 3 | Same-origin `POST /api/gemini/generate` enters `checkRateLimit(req)` (`server/geminiHandler.ts:268-277`) | Request #41 returns HTTP `429` + `Retry-After` |
| 4 | Non-allowlisted `model` checked against `ALLOWED_TEXT_MODELS` (`server/geminiHandler.ts:295-298`) | **Handled Safely** (HTTP `400` rejected before Gemini SDK call) |

#### Conclusion
**Fix Verified** - Disallowed cross-origin callers, unapproved model names, oversized bodies, and burst floods are rejected deterministically before invoking `@google/genai`.

---

### 2. Unsafe External Link Injection (`javascript:` Scheme)
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Protocol Navigation / Reverse Tabnabbing |
| Impact | Medium |
| Affected File | `src/components/portfolio/ProjectStudio.tsx:500` |
| Test Scenario | Imported repository metadata containing `url: "javascript:alert(document.domain)"` |

#### How It Was Fixed
Routed all dynamic repository, learning resource, and Google Calendar links through `sanitizeExternalHttpUrl(rawUrl, fallbackUrl)` and enforced `rel="noopener noreferrer"`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Link attribute evaluates `sanitizeExternalHttpUrl("javascript:alert(1)", "https://github.com")` (`src/utils/urlValidator.ts:11`) | Parsed via `new URL(trimmed)` |
| 2 | `SAFE_HTTP_PROTOCOLS.has(parsed.protocol)` evaluates `javascript:` (`src/utils/urlValidator.ts:17-19`) | Condition fails, returns `"https://github.com"` |
| 3 | Anchor renders `rel="noopener noreferrer"` (`src/components/portfolio/ProjectStudio.tsx:502`) | **Handled Safely** (script scheme stripped and `window.opener` severed) |

#### Conclusion
**Fix Verified** - Dangerous non-HTTP(S) URI schemes cannot reach anchor `href` attributes or trigger script execution on click.

---

### 3. In-Browser Coding Sandbox Global Escaping
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unisolated Client Code Evaluation |
| Impact | Medium |
| Affected File | `src/utils/codeSandbox.ts:221` |
| Test Scenario | Challenge submission attempting `const leaked = typeof window === 'undefined' && typeof fetch === 'undefined' && typeof localStorage === 'undefined'` or >32 KB payload |

#### How It Was Fixed
Created `compileSandboxedFactory` enforcing strict mode, a `32 KB` source ceiling, a frozen no-op console, and parameter shadowing of ambient browser globals to `undefined`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `runCodingChallengeTests` / `runDsaProblemTests` calls `compileSandboxedFactory` (`src/utils/codeSandbox.ts:221`) | Checks `jsCode.length <= 32768` |
| 2 | `new Function(...)` defines lexical parameters `window, document, globalThis, self, top, parent, frames, fetch, XMLHttpRequest, WebSocket, EventSource, navigator, location, localStorage, sessionStorage, indexedDB` (`src/utils/codeSandbox.ts:225-244`) | All resolve to `undefined` inside strict mode |
| 3 | Factory executes with `SANDBOX_NOOP_CONSOLE` as sole argument (`src/utils/codeSandbox.ts:245`) | **Handled Safely** (no DOM/storage/network reference accessible directly) |

#### Conclusion
**Fix Verified** - Submitted coding challenge snippets run cleanly against test assertions while ambient DOM, storage, and network globals are shadowed to `undefined`.

---

### 4. Unauthenticated or Cross-Owner Firestore Collection Writes
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Ownership & Path ID Enforcement in Security Rules |
| Impact | High |
| Affected File | `firestore.rules:113` |
| Test Scenario | Authenticated user `uid_attacker` attempting `create` or `update` on `/agentWorkflows/bad..id` or `/agentWorkflows/wf1` with `ownerId: "uid_victim"` |

#### How It Was Fixed
Tightened `peerGroups`, `agentWorkflows`, and `auditLogs` rules to require `isValidId(...)` path formatting plus `request.auth.uid` ownership equality.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request targets `/agentWorkflows/bad..id` or `/agentWorkflows/wf1` (`firestore.rules:123-132`) | Rule evaluator enters `match /agentWorkflows/{workflowId}` |
| 2 | `isValidId(workflowId)` checks `^[a-zA-Z0-9_-]{1,128}$` (`firestore.rules:34-36`) | Path traversal/malformed IDs denied |
| 3 | `create` / `update` checks `ownerId == request.auth.uid || isAdmin()` (`firestore.rules:127-131`) | **Handled Safely** (cross-user access denied) |

#### Conclusion
**Fix Verified** - Shared Firestore collections enforce strict ID syntax and authenticated ownership checks locally (awaiting explicit user approval before deploying updated rules to Firebase).
