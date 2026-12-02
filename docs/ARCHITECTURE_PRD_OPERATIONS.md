# SkillSync AI 4.0 — PRD, System Architecture, Design & Operations Manual

## 1. Concise Product Requirements Document (PRD)

### Target Users & Problem Statement
- **Primary Persona:** Software engineering students, new graduates, and early-career engineers preparing for technical hiring bars.
- **Secondary Persona:** Engineering recruiters / career mentors evaluating candidate skill evidence without bias.
- **Problem:** Job readiness preparation is fragmented across unverified resume claims, isolated coding problems, manual spreadsheet trackers, and disconnected calendar reminders.
- **Solution:** A unified workspace combining deterministic ATS scoring, verified coding/quiz credentials, mock interview scheduling synced to Google Calendar, 30-day progress telemetry, and AI mentorship.

### Core User Journeys
1. **Onboarding & Dashboard Telemetry:** Candidate reviews `SmartDashboard` readiness index, dynamic skill-gap insights, 30-day Recharts trajectory (`SkillProgressChart`), and sets hourly micro-learning blocks in `DailyGoalTracker` (`localStorage`).
2. **Resume & Job Match Loop:** Candidate edits/switches resumes in `ResumeLab`, runs deterministic ATS keyword density checks (`atsCalculator.ts`), and filters eligible roles in `JobMatchEngine` (`eligibilityChecker.ts`).
3. **Verification & Coding Proof:** Candidate passes technical assessments and executes real test cases inside the in-browser TypeScript-stripping sandbox (`codeSandbox.ts`) to upgrade skills from `selfDeclaredSkills` to `verifiedSkills`.
4. **Scheduled Practice & Google Calendar Sync:** Candidate opens `ScheduleInterviewModal` from `InterviewArena`, selects role (preset or custom), date, slot, and optional notes, reviews confirmation summary, and optionally syncs directly to Google Calendar (`calendarSyncService.ts`) using in-memory OAuth access token.
5. **Portfolio & Talent Passport Export:** Candidate audits public GitHub repos (`githubService.ts`), adds HTTP(S)-sanitized projects (`urlValidator.ts`), generates 1K/2K/4K visual diagrams, and downloads a deterministic W3C-structured credential passport JSON (`TalentMarketplace.tsx`).

---

## 2. System Architecture & Data Lifecycle

### Client-Server Separation
- **Browser Client (`src/`):** React 19 SPA compiled by Vite 8, styling via Tailwind CSS v4 (`src/index.css`). Never holds `GEMINI_API_KEY`.
- **Server Proxy (`server/geminiHandler.ts`):** Attached to Vite `configureServer` and `configurePreviewServer` (`vite.config.ts`). Handles `/api/health`, `/api/gemini/generate`, `/api/gemini/chat`, `/api/gemini/image`, and `/api/agent/deliberate`.
  - Validates JSON payload size (`<= 1 MB`), prompt length bounds (`<= 32,000` chars; images `<= 4,000` chars), resolution/aspect ratio allowlists.
  - Emits `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store`.
  - Restricts CORS `Access-Control-Allow-Origin` to `localhost`/`127.0.0.1` or configured `APP_URL`.

### Persistence & Privacy Lifecycle
1. **Browser Cache (`localStorage`):** Persists `skillsync_user`, `skillsync_resumes`, `skillsync_applications`, `skillsync_projects`, `skillsync_roadmap`, `skillsync_calendar`, `skillsync_agent_tasks`, `skillsync_notifications`, `skillsync_joined_squads`, `skillsync_talent_invites`, and `skillsync_daily_goals_v1` (`YYYY-MM-DD` map).
2. **Cloud Sync (`Firebase Auth + Firestore`):**
   - `firebaseService.ts` initializes Firestore with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })` and falls back to `memoryLocalCache()` if IndexedDB is blocked.
   - All `/users/{uid}/*` writes check `auth.currentUser` before issuing Firestore calls.
   - `firestore.rules` enforce strict UID ownership (`isOwner(userId) || isAdmin()`).
3. **OAuth Token Handling:** Google Calendar OAuth token (`https://www.googleapis.com/auth/calendar.events`) is stored **strictly in memory** (`cachedGoogleAccessToken` in `firebaseService.ts`) and cleared on sign-out — never written to `localStorage`.

---

## 3. Design System Tokens
- **Palette:** Deep Midnight Canvas `#080B18`, Elevated Panel `#0c1224`, Surface Card `slate-900/60`, Primary Accent Indigo `#6366f1`, Secondary Signal Cyan `#22d3ee`, Positive Emerald `#10b981`, Warning Amber `#f59e0b`, Critical Rose `#f43f5e`.
- **Typography:** `Plus Jakarta Sans` for UI copy and headings, `JetBrains Mono` (`tabular-nums`) for scores, quotas, and code telemetry.
- **Accessibility & Motion:** High-contrast borders (`border-indigo-500/20`, `border-slate-800`), semantic `<button>` triggers, Escape key closure on modals/drawers, and Three.js animation throttling via `checkPrefersReducedMotion()` and `document.hidden`.

---

## 4. Suggested Git & Commit Strategy
- `chore(security): restrict API CORS, validate image params, and add /api/health`
- `fix(interview): repair custom role selection & label bindings in ScheduleInterviewModal`
- `feat(dashboard): derive live career insights and persist workspace state`
- `test(api): add Node test coverage for server routes and URL validation`
- `docs: update README and add PRD, Learning Guide, and Interview Prep manuals`

---

## 5. Release, Deployment & Rollback Checklist

### Pre-Release Verification Gate
1. `npx --yes tsx --test $(find src server -name '*.test.ts' | sort | tr '\n' ' ')` — 100% pass, 0 skipped.
2. `npm run lint` (`tsc --noEmit`) — 0 TypeScript errors.
3. `npm run build` — Vite bundle succeeds cleanly (`dist/` produced).
4. Verify `.env.example` contains placeholder keys only and `git grep "sk_live"` returns zero matches.
5. Verify `/api/health` responds `200 OK` on port `3000`.
6. Deploy updated `firestore.rules` via Firebase deploy if rule changes occurred.

### Rollback Procedure
1. **Application Rollback:** Redeploy the previous tagged release container / Git commit (`git revert <bad-commit>` or restore prior build artifact) and restart server process on port `3000`.
2. **Database Rules Rollback:** Restore previous `firestore.rules` revision from Git history (`git checkout <prev-sha> -- firestore.rules`) and redeploy rules immediately.
3. **Client Cache Recovery:** Because `localPersistence.ts` wraps `JSON.parse` in safe fallbacks (`loadPersistedArray`) and `dailyGoals.ts` handles corrupted JSON gracefully, malformed client caches automatically fall back without crashing.
