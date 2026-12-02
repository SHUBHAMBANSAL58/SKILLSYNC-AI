# SkillSync AI 4.0 — Complete Developer Ownership Learning Guide

This guide breaks down every architectural decision, file flow, state boundary, and engineering trade-off inside **SkillSync AI 4.0** so you can maintain, extend, debug, and explain every single line with full confidence.

---

## 1. Plain-English Overview
SkillSync AI 4.0 helps software engineering candidates measure job readiness with real numbers instead of guesswork:
- It scores resumes against job keywords (`src/utils/atsCalculator.ts`).
- It checks degree/CGPA/backlog eligibility (`src/utils/eligibilityChecker.ts`).
- It runs actual JavaScript/TypeScript coding tests inside the browser (`src/utils/codeSandbox.ts`).
- It plots 30-day growth charts (`SkillProgressChart.tsx`), tracks daily hourly study goals (`DailyGoalTracker.tsx`), schedules mock interviews (`ScheduleInterviewModal.tsx`) with Google Calendar sync (`calendarSyncService.ts`), and proxies AI requests safely through a backend server handler (`server/geminiHandler.ts`).

---

## 2. Architecture & File Map
```
skillsync-ai/
├── index.html                        # Entry HTML + fonts + OpenGraph metadata
├── metadata.json                     # AI Studio app metadata & server-side Gemini capability
├── vite.config.ts                    # Vite 8 config mounting apiPlugin() middleware
├── firestore.rules                   # UID-scoped & admin-scoped Firestore security rules
├── server/
│   ├── geminiHandler.ts              # /api/health, /api/gemini/*, /api/agent/deliberate
│   └── geminiHandler.test.ts         # Mock HTTP tests for server validation & health
└── src/
    ├── App.tsx                       # Root layout, state store, Firebase auth hydration, routing
    ├── index.css                     # Tailwind CSS v4 import & global animations
    ├── types/                        # TypeScript contracts (career.ts, agents.ts, nova.ts)
    ├── services/
    │   ├── firebaseService.ts        # Auth, IndexedDB persistence, Firestore CRUD helpers
    │   ├── geminiService.ts          # Client fetch wrapper -> /api/gemini/* & /api/agent/*
    │   ├── calendarSyncService.ts    # Google Calendar REST v3 event creator
    │   ├── githubService.ts          # GitHub REST API v3 audit client
    │   ├── graphRagService.ts        # 64-dim cosine + BM25 + 2-hop graph retriever
    │   ├── multiLlmRouter.ts         # Task classifier + prompt-injection guard + router
    │   ├── agentNetwork.ts           # 4-stage workflow reducer (Planner->Designer->Builder->Tester)
    │   └── novaIntelligence.ts       # Voice command parser & Career Digital Twin simulator
    ├── utils/
    │   ├── atsCalculator.ts          # Deterministic keyword extraction & ATS score formula
    │   ├── eligibilityChecker.ts     # CGPA / batch / backlog eligibility rule engine
    │   ├── codeSandbox.ts            # TS type stripper + Function() test runner
    │   ├── dailyGoals.ts             # Daily goal CRUD + per-date localStorage repository
    │   ├── skillProgress.ts          # 30-day deterministic progression series & deltas
    │   ├── urlValidator.ts           # HTTP(S) URL sanitizer & deterministic FNV-1a digest
    │   ├── localPersistence.ts       # Safe JSON array localStorage helpers
    │   ├── avatarAssets.ts           # Offline-safe SVG avatar & architecture generators
    │   └── interaction.ts            # Motion curves, reduced-motion checks, kinetic splitter
    └── components/                   # Feature UI modules organized by domain
```

---

## 3. End-to-End Request Flow (Frontend -> Server -> Database / AI)
1. **User clicks "Submit for Evaluation" in `InterviewArena.tsx`**
   - Calls `askGemini()` (`src/services/geminiService.ts`) -> `fetch('/api/gemini/generate', { method: 'POST', ... })`.
   - Vite dev/preview middleware passes `/api/*` requests to `handleApiRequest()` in `server/geminiHandler.ts`.
   - `parseBody()` enforces the 1 MB size limit and parses JSON cleanly.
   - Handler validates `prompt` non-empty and `<= 32,000` chars.
   - If `process.env.GEMINI_API_KEY` is configured, it calls `@google/genai` server-side; otherwise (or on upstream failure) it computes a structured fallback JSON evaluation so the UI stays functional.
2. **User Schedules & Syncs an Interview (`ScheduleInterviewModal.tsx`)**
   - `ScheduleInterviewModal` collects role (preset or custom), type, date, slot, duration, notes, and `syncToGoogle` checkbox.
   - Clicking **Review & Confirm** transitions to the mandatory confirmation step (`step === 'confirm'`).
   - Clicking **Confirm & Schedule Interview** builds a `CalendarEvent` and invokes `onSchedule`.
   - `InterviewArena.handleScheduleSubmit` calls `pushEventToGoogleCalendar(event)` (`calendarSyncService.ts`), which obtains the in-memory OAuth access token via `ensureGoogleCalendarToken()` and `POST`s to Google Calendar v3.
   - `App.handleAddCalendarEvent` updates React state, persists to `localStorage` (`skillsync_calendar`), and syncs to Firestore `users/{uid}/calendarEvents/{event.id}` if authenticated.

---

## 4. Data Modeling & Database Explanation
Because SkillSync AI is an offline-first Firebase app:
- **Document Hierarchy in Firestore:**
  - `/users/{userId}` — Profile summary (`readinessScore`, `verifiedSkills`, `streakDays`, `cgpa`).
  - `/users/{userId}/resumes/{resumeId}` — Uploaded/edited resume documents.
  - `/users/{userId}/applications/{appId}` — Kanban application stages.
  - `/users/{userId}/assessments/{skillId}` — Earned skill verification records.
  - `/users/{userId}/calendarEvents/{eventId}` — Scheduled interviews and milestones.
  - `/opportunities/{opportunityId}` & `/challenges/{challengeId}` — Admin-curated datasets.
- **`localStorage` Mirrors:** Allow instant hydration before login and graceful recovery if offline or in preview mode without Firebase sign-in.

---

## 5. Authentication & Security Choices
- **Server-Side AI Keys:** `GEMINI_API_KEY` never leaves `server/geminiHandler.ts`. Never prefixed with `VITE_`.
- **In-Memory OAuth Token:** `cachedGoogleAccessToken` stays in JS heap memory (`firebaseService.ts`) instead of `localStorage` to prevent XSS token theft.
- **URL Sanitization (`urlValidator.ts`):** User-entered repository and live demo URLs in `ProjectStudio.tsx` pass through `sanitizeExternalHttpUrl`, blocking `javascript:` or `data:` XSS payloads.
- **Sandbox Token Hygiene (`SecurityConsole.tsx`):** Uses `ss_sandbox_demo_` prefix rotated via `crypto.getRandomValues` instead of misleading `sk_live_` strings.
- **Strict Firestore Rules (`firestore.rules`):** `isOwner(userId)` gates every private collection to `request.auth.uid == userId`.

---

## 6. Per-Feature Architectural Breakdown
- **Recharts 30-Day Progress (`SkillProgressChart.tsx` + `skillProgress.ts`):** Pure `buildSkillProgressSeries()` anchors Day 30 exactly to the user's current `verifiedSkills` scores and back-projects realistic smooth growth curves, decoupled from Recharts JSX so math is 100% unit-testable.
- **Floating Portal Menu (`QuickActionsMenu.tsx`):** Uses `ReactDOM.createPortal(..., document.body)` so CSS `transform` inside `motion.div` tab transitions cannot trap `position: fixed` coordinates.
- **In-Browser Code Runner (`codeSandbox.ts`):** Strips TypeScript annotations (interfaces, generics, parameter types, return types, non-null `!`) while preserving `!==`, then evaluates candidate functions inside `"use strict"` `Function()`.

---

## 7. Key Debugging Concepts & Failure Modes
1. **Stale React State Closures:** Fixed in `App.tsx` (`setProjects((prev) => [...prev, p])`) so rapid consecutive additions never overwrite each other.
2. **Broken Controlled Select Options:** Fixed in `ScheduleInterviewModal.tsx` by introducing explicit `isCustomRole` boolean state rather than checking `!availableRoles.includes(role)` while `role` was still a preset string.
3. **`position: fixed` Trapping Inside `transform` Ancestors:** Why `QuickActionsMenu` was moved to `document.body` via `createPortal`.
4. **WebGL Context Loss in Headless Browsers:** `HolographicCommandCenter.tsx` and `SkillGalaxyCanvas.tsx` wrap `new THREE.WebGLRenderer(...)` in `try/catch` and dispose geometries/materials cleanly on unmount.

---

## 8. 6 Independent Hands-On Practice Exercises
1. **Add a 5th Metric Series to `SkillProgressChart.tsx`:** Extend `SkillProgressPoint` in `src/utils/skillProgress.ts` with `postgresql`, update its unit test to verify anchoring on Day 30, and add a line/bar series in `SkillProgressChart.tsx`.
2. **Add a New Route `/api/ats/score` on the Server:** Add a `POST` route in `server/geminiHandler.ts` calling `calculateATSScore` from `src/utils/atsCalculator.ts`, write a unit test in `server/geminiHandler.test.ts`, and verify HTTP 400 on missing fields.
3. **Support Filtering Past vs. Upcoming Scheduled Interviews:** In `InterviewArena.tsx`, split `scheduledInterviews` by `evt.date >= todayIso` and render an archive toggle.
4. **Add Goal Priority Filtering to `DailyGoalTracker.tsx`:** Add a status filter (`All` | `Remaining` | `Done`) using pure helper functions in `src/utils/dailyGoals.ts`.
5. **Persist Selected NOVA Persona:** Save `selectedPersonality` in `HolographicCommandCenter.tsx` to `localStorage` (`skillsync_nova_persona`) with type-guard validation on load.
6. **Verify Web Crypto Digest Consistency:** Upgrade `computeDeterministicDigest` usage in `TalentMarketplace.tsx` to compare client-side `crypto.subtle.digest('SHA-256', ...)` asynchronously and display a verified badge when matched.
