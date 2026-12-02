# SkillSync AI 4.0 — Technical Interview Preparation Package

---

## 1. 60-Second Project Elevator Pitch
> "I built **SkillSync AI 4.0**, a full-stack career readiness platform in React 19, TypeScript, Tailwind v4, Firebase Firestore, Three.js, Recharts, and Google Gemini. Instead of letting candidates guess whether they're job-ready, it computes deterministic ATS keyword scores, checks academic placement eligibility, executes real JavaScript/TypeScript coding tests inside a browser sandbox, tracks 30-day skill growth and daily micro-learning goals, and lets users schedule mock interviews that sync directly to Google Calendar with one click. To keep credentials safe, Gemini calls are routed through a validated Node server middleware with size/origin checks, Google Calendar OAuth tokens stay strictly in memory, and Firestore security rules isolate every document to the authenticated user's UID—backed by 60+ automated Node unit and API tests plus headless Playwright browser verification."

---

## 2. How to Explain AI-Assisted Engineering Honestly
> "I used AI coding tools as an architecture and acceleration multiplier, while owning the engineering verification myself. Specifically, I reviewed every service boundary, caught real bugs like stale React closures, broken controlled custom-role dropdown state, CSS transform containment breaking fixed portals, and misleading sandbox API key prefixes—then decoupled pure business logic into TypeScript modules tested with `node:test` and verified live desktop/mobile rendering and console hygiene in headless Chromium."

---

## 3. 30 Beginner Interview Questions & Answers

1. **What problem does SkillSync AI solve?**
   It replaces fragmented spreadsheets and generic advice with measurable ATS scoring, verified coding tests, interview practice, and calendar scheduling in one workspace.
2. **What frontend stack does the app use?**
   React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Recharts, Three.js, and Lucide icons.
3. **Why did you use TypeScript instead of plain JavaScript?**
   Strict interfaces (`UserProfile`, `CalendarEvent`, `PortfolioProject`) catch mismatched payloads and refactoring bugs at compile time before runtime.
4. **How is styling managed in the project?**
   Tailwind CSS v4 imported via `@import "tailwindcss";` in `src/index.css` with consistent midnight glassmorphism utility classes.
5. **What is `src/App.tsx` responsible for?**
   It holds top-level application state, syncs collections to `localStorage` and Firestore, subscribes to Firebase Auth, and switches between all feature modules.
6. **How does data persist if the user hasn't signed in with Google yet?**
   Via safe `localStorage` helpers (`src/utils/localPersistence.ts` and `src/utils/dailyGoals.ts`) with JSON parse fallback protection.
7. **What happens when a user refreshes the page on the Daily Goal Tracker?**
   Goals are keyed by date (`YYYY-MM-DD`) inside `localStorage` (`skillsync_daily_goals_v1`), so added, toggled, or edited hourly goals reload intact.
8. **How does `QuickActionsMenu` open and navigate?**
   It renders a floating button via React `createPortal(..., document.body)` and triggers callbacks in `SmartDashboard` / `App` to jump directly into modules or focus the Daily Goal form.
9. **What does the `ResumeLab` ATS score measure?**
   Deterministic keyword coverage, density, and missing high-priority skills extracted via pure functions in `src/utils/atsCalculator.ts`.
10. **What does `eligibilityChecker.ts` evaluate?**
    Candidate CGPA, graduation year, active backlogs, and required technical skills against job opportunity cutoffs (`ELIGIBLE`, `CONDITIONAL_WARNING`, `NOT_ELIGIBLE`).
11. **What charts are used in the 30-Day Progress Dashboard?**
    Recharts `AreaChart` and `BarChart` wrapped in `ResponsiveContainer`, displaying TypeScript, React, System Design, and Overall Readiness.
12. **How does the Interview Arena evaluate answers?**
    It sends the question, role, and user answer to `/api/gemini/generate` requesting structured JSON (`technicalScore`, `communicationScore`, `strengths`, `critique`, `modelAnswer`).
13. **What happens if `GEMINI_API_KEY` is not set during local development?**
    `server/geminiHandler.ts` catches the missing key and returns a deterministic, well-formed fallback response so UI flows keep working without crashing.
14. **How do users schedule mock interviews?**
    Through `ScheduleInterviewModal.tsx`, which supports preset or custom roles, interview focus, date/slot selection, duration, notes, confirmation summary, and calendar creation.
15. **How does Google Calendar sync work?**
    `calendarSyncService.ts` uses an in-memory Google OAuth Bearer token (`https://www.googleapis.com/auth/calendar.events`) to `POST` directly to Google Calendar REST API v3.
16. **Where is the Firebase client configured?**
    In `firebase-applet-config.json` and initialized in `src/services/firebaseService.ts`.
17. **What does `firestore.rules` enforce?**
    Strict UID ownership (`request.auth.uid == userId`) on `/users/{userId}/*` and admin checks (`isAdmin()`) on curated `/opportunities` and `/challenges`.
18. **How does GitHub profile auditing work?**
    `githubService.ts` fetches live public repository metadata from GitHub's REST API v3 (`api.github.com`) and calculates language share, stars, and readiness feedback.
19. **What does the 3D Skill Galaxy canvas render?**
    An interactive Three.js node lattice representing skill domains and verified proficiency scores.
20. **What if a browser or headless device lacks WebGL support?**
    `try/catch` around `new THREE.WebGLRenderer(...)` catches initialization errors and displays a clean fallback panel without throwing unhandled exceptions.
21. **How are modals made keyboard-accessible?**
    Modals attach `keydown` listeners for `Escape`, declare `role="dialog"` and `aria-modal="true"`, and use explicit `aria-label` / `htmlFor` bindings.
22. **Why avoid `window.alert` and `window.open`?**
    Browser preview iframes often block or disrupt UX on popups; instead, notices render inline in React UI and external links use `<a target="_blank" rel="noopener noreferrer">`.
23. **What is the purpose of `/api/health`?**
    It provides a fast machine-readable readiness probe returning HTTP 200, service name, Gemini configuration flag, and uptime.
24. **How are unit tests executed?**
    Using Node's native test runner via `npx --yes tsx --test` on `*.test.ts` files.
25. **Why separate pure utilities (`src/utils/*.ts`) from React components?**
    Pure TypeScript functions execute in milliseconds in Node without DOM mocking, making business rules easy to verify deterministically.
26. **How does `TalentMarketplace` support bias-free screening?**
    Recruiters can toggle **Blind Hiring Mode**, which replaces candidate names and photos with anonymized `#ID-xxx` identifiers.
27. **What does W3C Verifiable Passport export do?**
    Exports a structured JSON file containing the candidate's verified skills, scores, and a deterministic 128-bit digest (`computeDeterministicDigest`).
28. **How does `DsaAndSpacedRepetition` track flashcard retention?**
    Implements Leitner box intervals so missed concepts appear more frequently while mastered concepts space out.
29. **What is `HMR` disabled mode in `vite.config.ts`?**
    Checks `process.env.DISABLE_HMR === 'true'` to disable file-watching/HMR WebSockets during automated edits and prevent UI flickering.
30. **How do you build the production bundle?**
    `npm run build` runs Vite to output optimized static assets into `dist/`.

---

## 4. 30 Intermediate Interview Questions & Answers

1. **Why proxy Gemini calls through `server/geminiHandler.ts` instead of calling `@google/genai` in React?**
   Calling from React would bundle `GEMINI_API_KEY` into client JS where any user could extract it in DevTools. Proxying through `/api/*` keeps secrets strictly server-side.
2. **Why did you render `QuickActionsMenu` with `ReactDOM.createPortal(..., document.body)`?**
   `App.tsx` wraps routes in `motion.div` with CSS transforms (`CINEMATIC_TRANSITION_VARIANTS`). In CSS, a transformed ancestor creates a new containing block that traps `position: fixed` descendants; mounting into `document.body` guarantees true viewport pinning on desktop and mobile.
3. **Explain the custom-role state bug you fixed in `ScheduleInterviewModal.tsx`.**
   Originally `<select value={availableRoles.includes(role) ? role : 'custom'}>` ignored `onChange` when `e.target.value === 'custom'`, leaving `role` set to a preset string so the custom input never rendered. Adding explicit `isCustomRole` boolean state cleanly toggles the custom text field and disables confirmation if empty.
4. **How does `parseBody()` in `server/geminiHandler.ts` guard against memory exhaustion?**
   It tracks cumulative `byteLength` on `data` chunks and immediately rejects with `HttpError(413)` if payload size exceeds 1 MB (`MAX_BODY_BYTES`), preventing large-body DoS attacks.
5. **Why avoid `Math.random()` for tokens and verification hashes?**
   `Math.random()` is not cryptographically secure and creates nondeterministic behavior. `SecurityConsole` uses `crypto.getRandomValues` for sandbox token rotation, and `TalentMarketplace` uses `computeDeterministicDigest` so identical skill states yield identical digests.
6. **How does `localPersistence.ts` protect against corrupted `localStorage` data?**
   It wraps `localStorage.getItem` + `JSON.parse` in `try/catch`, verifies `Array.isArray(parsed)` (or schema shape), and cleanly falls back to initial defaults without crashing React hydration.
7. **How does `firebaseService.ts` support multi-tab offline caching?**
   It initializes Firestore with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })` and wraps initialization in `try/catch` to degrade gracefully to `memoryLocalCache()` if browser storage is restricted.
8. **Why should OAuth access tokens (`cachedGoogleAccessToken`) stay out of `localStorage`?**
   Any third-party script or XSS bug can read `localStorage`. Keeping short-lived OAuth tokens strictly in module memory limits persistence and exposure.
9. **How does `codeSandbox.ts` compile TypeScript user submissions in the browser without pulling a 5 MB compiler?**
   `stripTypeScriptTypes()` uses balanced angle/parenthesis parsers (`stripBalancedGenerics`, `stripFunctionSignatures`) to strip interfaces, type annotations, generics, and non-null `!` (while preserving `!==`) before evaluating inside `"use strict"` `Function()`.
10. **What trade-offs exist with using `new Function()` for client coding challenges?**
    It avoids server RCE risk completely by executing in the user's own browser tab, though infinite loops could freeze the UI tab (future hardening: run inside a Web Worker with a timeout kill-switch).
11. **How does `atsCalculator.ts` compute deterministic ATS scores?**
    It tokenizes resume vs. job description text against a curated technical dictionary, calculates matched vs. missing keyword ratios, and produces repeatable percentage metrics.
12. **How does `buildSkillProgressSeries` anchor historical curves accurately?**
    It works backward from today (`day = 30`) using deterministic cosine/sine easing so the final data point always equals the user's live verified skill scores in `user.verifiedSkills`.
13. **Explain the 4-stage / 10-agent state machine (`agentNetwork.ts`).**
    Tasks advance strictly across `Not Started -> Planning -> Designing -> Building -> Testing -> Review -> Completed` (or loop `Testing -> Building` on failure), emitting typed audit chat messages at each transition.
14. **How does GraphRAG in `graphRagService.ts` combine dense and sparse search?**
    It generates 64-dim unit-normalized embeddings for cosine similarity (`denseScore`), combines with keyword term-frequency (`bm25SparseScore`) using `hybridScore = alpha * denseScore + (1 - alpha) * sparseScore`, then traverses up to 2 graph hops for path citations.
15. **How does `multiLlmRouter.ts` defend against prompt injection?**
    `auditPromptSecurity()` checks prompts against regex signatures for instruction overrides, jailbreaks, system-prompt extraction, and delimiter impersonation, assigning a `riskScore` and blocking execution when `requireZeroInjection` is enabled.
16. **How did you make `SmartDashboard` insights reactive instead of static?**
    Derived `topSkill`, `secondSkill`, `lowestSkill`, and `topOpportunity` dynamically from `Object.entries(user.verifiedSkills)` sorted by score and `opportunities[0]`, so verifying skills immediately updates diagnostic copy.
17. **Why use functional state updates like `setProjects((prev) => [...prev, p])`?**
    Passing `[...projects, p]` captures stale `projects` references if callbacks fire inside effects or rapid consecutive updates; functional updaters guarantee ordering against latest state.
18. **How does `Three.js` respect `prefers-reduced-motion`?**
    Both `SkillGalaxyCanvas` and `HolographicCommandCenter` inspect `checkPrefersReducedMotion()`; if true, they render a single crisp static frame (`renderFrame(0)`) instead of continuous `requestAnimationFrame` spinning, and skip animation frames when `document.hidden` is true.
19. **Why sanitize URLs before rendering external links in `ProjectStudio.tsx`?**
    A user entering `javascript:alert(...)` in the repository or demo URL field would create a stored XSS vector via `<a href=...>`. `sanitizeExternalHttpUrl()` strictly permits `http:` and `https:`.
20. **Why did you change `Access-Control-Allow-Origin: *` in `server/geminiHandler.ts`?**
    Wildcard CORS lets any external website send requests to local/hosted API routes. Restricting `isAllowedCorsOrigin()` to localhost / configured `APP_URL` tightens cross-origin boundaries cleanly.
21. **What security headers does `sendJson()` emit and why?**
    `X-Content-Type-Options: nosniff` prevents MIME-sniffing, `Referrer-Policy: strict-origin-when-cross-origin` limits URL leakage, and `Cache-Control: no-store` ensures AI/auth responses aren't cached on shared proxies.
22. **How are large chat histories bounded on `/api/gemini/chat`?**
    History slices `.slice(-40)` and caps per-turn text length to `MAX_PROMPT_CHARS` (`32,000`) to prevent unbounded token payloads and memory spikes.
23. **How are `avatarUrl` failures handled if an external image fails to load?**
    `onError` handlers swap `e.currentTarget.src` cleanly to `createInitialsAvatarSvg(name)` (`data:image/svg+xml`), avoiding broken image icons without infinite loops.
24. **Why does `InterviewArena` use a two-step confirmation UI in `ScheduleInterviewModal`?**
    External side effects (pushing an event to a user's Google Calendar) should never happen silently on first click; Step 2 summarizes role, time, duration, and sync target before committing.
25. **How does `App.tsx` hydrate Firestore data without blocking guest users?**
    `subscribeToAuth` hydrates `loadUserProfile`, `loadUserResumes`, `loadUserApplications`, and `loadUserCalendarEvents` in parallel via `Promise.allSettled` when signed in; if unauthenticated, it clears skeleton loading cleanly and serves local cached data.
26. **Why use `Promise.allSettled` instead of `Promise.all` during Firestore hydration?**
    If one subcollection fails or has no documents yet, `Promise.allSettled` lets the remaining collections hydrate independently instead of failing the whole Promise batch.
27. **How do you test `handleApiRequest` without binding a real TCP port?**
    `server/geminiHandler.test.ts` constructs lightweight `EventEmitter`-based mock `IncomingMessage` and `ServerResponse` objects, testing status codes, headers, and JSON bodies in milliseconds.
28. **What prevents memory leaks in Three.js components across tab switches?**
    Cleanup functions cancel `requestAnimationFrame`, remove `resize` listeners, detach `renderer.domElement`, and explicitly call `.dispose()` on geometries, materials, and the renderer.
29. **How is mobile horizontal overflow prevented across charts and modals?**
    Responsive grids (`grid-cols-1 lg:grid-cols-12`), `ResponsiveContainer width="100%"` in Recharts, `overflow-x-hidden` on root shell, and `max-w-[calc(100vw-2rem)]` on the floating portal menu.
30. **How did you fix misleading status indicators in `Sidebar` and `CareerModulesView`?**
    Instead of printing static "Connected" / "Database Online" even before login, both now check `auth.currentUser` and accurately display `Local Cache Mode` vs `Cloud Synced` / `Cloud Authenticated`.

---

## 5. 20 Advanced System Design & Engineering Questions & Answers

1. **If SkillSync AI grows to 100k concurrent users, what breaks first in the current architecture?**
   First, Vite middleware serving `/api/*` single-threaded without horizontal process management or distributed rate limiting would hit Gemini API quota limits (`429`). Second, client-side GraphRAG array scanning wouldn't scale to millions of user skill records—requiring a real vector index (`pgvector` / Vertex AI Vector Search).
2. **How would you implement real distributed rate limiting on `/api/gemini/*`?**
   Place an API Gateway or Express middleware backed by Redis sliding-window or token-bucket counters keyed by verified Firebase UID (from `Authorization: Bearer <idToken>` verified with `firebase-admin`), failing fast with HTTP `429` and `Retry-After`.
3. **Why should `/api/gemini/*` verify Firebase ID tokens in multi-tenant production?**
   Currently `/api/*` trusts same-origin browser calls without verifying `firebase-admin` ID tokens. Verifying `admin.auth().verifyIdToken()` ties LLM cost budgets to authenticated accounts and stops automated script abuse.
4. **How would you migrate client `codeSandbox.ts` execution to untrusted production grading?**
   Browser `Function()` can be bypassed by reading client state or running infinite loops (`while(true){}`). Move grading into an ephemeral isolated Web Worker (for client preview) with a hard timeout terminate signal, plus server-side Firecracker/gVisor containers for authoritative verified badges.
5. **What race condition can occur between `localStorage` cache hydration and Firestore `onAuthStateChanged`?**
   If the user edits a resume in the first 500ms while Firestore hydration finishes afterward, overwriting React state blindly with `setResumes(remoteResumes)` could clobber the local edit. Fix via per-document `updatedAt` timestamps (Last-Write-Wins or vector-clock merge).
6. **How would you make Google Calendar sync idempotent across retries?**
   Generate a deterministic iCal/UUID `id` (`int-sched-...`) stored on the `CalendarEvent`, check `event.googleEventId` before calling `POST`, or pass deterministic `id` via Google Calendar `events.import` / client metadata lookup so clicking twice never creates duplicate calendar invites.
7. **What happens if a Google OAuth token expires mid-session after 1 hour?**
   `pushEventToGoogleCalendar` checks `!response.ok`; on `401 Unauthorized`, the service should clear `cachedGoogleAccessToken` (`setGoogleAccessToken(null)`) and prompt re-authentication cleanly rather than reusing the stale token.
8. **Compare `persistentMultipleTabManager` vs `memoryLocalCache` in Firestore.**
   Multi-tab IndexedDB persistence syncs offline writes and snapshots across tabs via SharedWorker/BroadcastChannel, lowering read costs and enabling offline work; however, Safari private mode or strict iframe contexts can throw `QuotaExceededError` or `failed-precondition`, which is why our fallback chain catches errors and falls back to `memoryLocalCache`.
9. **How would you upgrade `graphRagService.ts` from 64-dim character hashing to semantic embeddings?**
   Replace `generateEmbedding()` with a batch call to Gemini `text-embedding-004` stored in PostgreSQL `pgvector` with an HNSW index (`m=16, ef_construction=64`), keeping BM25 via PostgreSQL `tsvector` + Reciprocal Rank Fusion (RRF).
10. **What are the failure modes of regex-based `auditPromptSecurity()`?**
    Attackers use Base64 encoding, homoglyphs, leetspeak, or split-token smuggling across turns. Defense-in-depth requires strict system/user role separation, structured output schemas (`responseSchema`), least-privilege tool schemas (human confirmation checkpoint like NOVA's HUD), and never executing raw LLM text as code.
11. **Why is `isAdmin()` in `firestore.rules` referencing `/admins/{uid}` plus email claims?**
    Custom claims propagate only on ID token refresh (up to 1 hour lag), whereas checking `exists(/databases/.../admins/$(request.auth.uid))` allows immediate revocation/granting at the database layer (at the cost of 1 extra Firestore document read per rule evaluation).
12. **Notice `/agentWorkflows/{workflowId}` in `firestore.rules` allows `write: if isAuthenticated()`. How would you harden it?**
    Add a `participantIds` or `ownerId` field check (`request.auth.uid == resource.data.ownerId || request.auth.uid in resource.data.participantIds`) and field-level schema validation (`request.resource.data.keys().hasOnly([...])`) to prevent cross-tenant tampering.
13. **How do you handle bundle size optimization with Recharts + Three.js + Firebase in Vite?**
    Introduce `React.lazy()` + `<Suspense>` code splitting per route/tab (`HolographicCommandCenter`, `SkillGalaxyCanvas`, `SkillProgressChart`, `GraphRagExplorer`) and `manualChunks` in `vite.config.ts` so initial First Contentful Paint doesn't block on Three.js.
14. **How would you test Three.js rendering pipelines in CI when GPUs aren't available?**
    Decouple math/physics helpers (orbit coordinates, particle initialization, reduced-motion branching) into pure functions tested in `node:test`, and use Playwright with SwiftShader (`--use-gl=angle --use-angle=swiftshader`) or clean WebGL fallback assertions (`pageerror === 0`).
15. **What happens to `parseBody` in `server/geminiHandler.ts` if a client sends chunked Transfer-Encoding slowly (>1.5s)?**
    Look at the 1500ms timer in `parseBody()`: if a huge valid payload stalls >1.5s over slow cellular networks, parsing partial JSON fails early. Using proper HTTP socket inactivity timeout (`req.setTimeout`) or `end` event framing with an explicit request timeout is cleaner for slow clients.
16. **How would you stream responses on `/api/gemini/chat` instead of waiting for full completion?**
    Use `ai.models.generateContentStream()`, set `Content-Type: text/event-stream`, flush chunks as SSE `data: ...\n\n` events, handle client `req.on('close')` abort signals to cancel upstream work cleanly.
17. **What accessibility edge cases remain in Single-Page App tab switching?**
    Moving focus or announcing active view headings via `aria-live="polite"` / `main` landmark focus management after navigation, and restoring focus back to the trigger button when a modal closes.
18. **How would you audit SkillSync AI's compliance with GDPR "Right to Erasure"?**
    Provide a `/api/account/delete` Cloud Function or authenticated batch delete routine clearing all `/users/{uid}/*` Firestore subcollections via recursive delete (`firebase-tools` / Firestore Admin bulkWriter) and purging `localStorage` keys (`Object.keys(localStorage).filter(k => k.startsWith('skillsync_'))`).
19. **Why did you use FNV-1a synchronous hashing for the Skill Passport card display?**
    React render paths are synchronous; synchronous 128-bit FNV-1a yields instant deterministic fingerprints on render, whereas `crypto.subtle.digest('SHA-256')` is async. For legally binding credentials, upgrade to server-signed Ed25519 / JWT Verifiable Credentials.
20. **How do you distinguish true empirical verification from client-side gaming in `SkillVerificationCentre`?**
    Moving verification grading server-side with signed JWT challenge tokens, randomized test suites hidden from the client bundle, and server-side verification writes (`admin SDK` updating `users/{uid}/assessments`) instead of trusting client writes directly.

---

## 6. Architecture, Database, API, Security & Debugging Scenarios
- **Scenario A (API Key Leak Prevention):** *Prompt:* "Someone notices `geminiService.ts` needs a new model parameter. Should we pass an API key header from React?" -> *Answer:* Never. Keep `GEMINI_API_KEY` strictly in `process.env` inside `server/geminiHandler.ts`; pass only allowlisted model names validated server-side.
- **Scenario B (Portal Layout Clipping):** *Prompt:* "A floating action menu works in isolation, but gets cut off inside `SmartDashboard`." -> *Answer:* Inspect ancestors for `transform`, `filter`, or `perspective` (`motion.div` in `App.tsx`); extract fixed overlay to `createPortal(..., document.body)`.
- **Scenario C (XSS via User Project URL):** *Prompt:* "User creates a portfolio project with `javascript:fetch(...)` as `demoUrl`." -> *Answer:* React escapes text, NOT `<a href>`. Always pass untrusted URLs through `new URL()` protocol allowlisting (`http:`/`https:` only) via `sanitizeExternalHttpUrl`.

---

## 7. Practical Coding & Debugging Challenges (Based on This Codebase)
1. **Challenge 1 (Bug Fix):** Given `DailyGoalTracker`, write a pure `toggleDailyGoal(goals, id)` function that updates completion status immutably without mutating the input array and persists deterministically per `dateKey`.
2. **Challenge 2 (Regex / Parser):** Why does `source.replace(/(\w+)!/g, '$1')` break JavaScript logic inside `codeSandbox.ts`, and how does negative lookahead `(?![=])` fix `!==` / `!=`?
3. **Challenge 3 (State Race):** Fix a double-click race in `App.tsx` where `onAddProject={(p) => setProjects([...projects, p])}` drops the first project if fired twice in one tick. (Solution: functional updater `prev => [...prev, p]`).

---

## 8. 6-Step Live Interview Demo Checklist
1. Open `http://localhost:3000` (desktop `1440x900`) — point out **Smart Dashboard**, dynamic insights, **30-Day Recharts Area/Bar chart**, **Daily Goal Tracker**, and floating **Quick Actions** portal menu.
2. Add a daily learning goal (`17:00`, `1h`), toggle completion, refresh the browser, and show persistence in `localStorage`.
3. Open **Interview Arena 2.0** -> click **Schedule Interview** -> switch to **-- Custom Role --**, enter a custom title, select a slot, step through Confirmation HUD, and demonstrate calendar addition + Google Calendar One-Click Sync flow.
4. Open **Project Studio** -> inspect Rubric & GitHub audit -> open Add Project modal & explain `sanitizeExternalHttpUrl` XSS protection.
5. Open **Enterprise Zero-Trust Security Console** -> click **Rotate Sandbox Token** & **Probe Quota** -> explain server-side `GEMINI_API_KEY` isolation, `/api/health`, and `firestore.rules` UID scoping.
6. Run unit tests live in terminal (`npx --yes tsx --test $(find src server -name '*.test.ts' | sort | tr '\n' ' ')`) to show 100% passing deterministic verification.
