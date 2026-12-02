# SkillSync AI 4.0 — AI Career Intelligence & Job Readiness Ecosystem

> **Tagline:** Build Skills. Prove Your Value. Get Hired.  
> **Recommended GitHub Repository:** `skillsync-ai`  
> **GitHub Description:** Full-stack AI career intelligence platform with ATS scoring, Recharts 30-day progress tracking, Google Calendar interview sync, GraphRAG reasoning, Three.js skill galaxy, and Firebase RBAC.  
> **Suggested Topics:** `react`, `typescript`, `tailwindcss`, `vite`, `gemini-api`, `firebase`, `firestore`, `threejs`, `recharts`, `graphrag`, `career-intelligence`

---

## Executive Overview

**SkillSync AI 4.0** transforms subjective job preparation into an evidence-based engineering readiness workflow built with React 19, TypeScript, Tailwind CSS v4, Vite, Firebase Auth/Firestore, Recharts, Three.js, and a server-side `@google/genai` proxy (`server/geminiHandler.ts`).

### Core Platform Modules
1. **NOVA 3D Holographic Command Core (`HolographicCommandCenter.tsx`, `NovaVisionModal.tsx`)**: Three.js particle reactor with Web Speech / Web Audio waveform UI, command intent parsing (`parseNovaCommand`), risk-gated confirmation HUD, and modal visual analyzer (`prefers-reduced-motion` aware).
2. **Smart Dashboard (`SmartDashboard.tsx`, `SkillProgressChart.tsx`, `DailyGoalTracker.tsx`, `QuickActionsMenu.tsx`)**:
   - Dynamic readiness index, verified skill pillars, weekly hours, and diagnostic cards derived live from `user.verifiedSkills` and `opportunities`.
   - **30-Day Skill Progress Dashboard** built with Recharts (`AreaChart` & `BarChart` toggle) plotting TypeScript, React, System Design, and Overall Readiness progression (`src/utils/skillProgress.ts`).
   - **Daily Micro-Learning Goal Tracker** persisted per date key in `localStorage` (`src/utils/dailyGoals.ts`).
   - **Floating Quick Actions Menu** rendered in a `createPortal(..., document.body)` overlay for `Upload Resume`, `Create Project`, `Start Interview`, `Verify Skill`, and `Add Daily Goal`.
3. **10-Agent Command Centre (`AgentCommandCentre.tsx`, `src/services/agentNetwork.ts`)**: Interactive orchestration workflow across 10 specialized agent roles (Planner, Designer, Builder, Tester, Researcher, Security, Data Scientist, Career Intel, Evaluator, Project Manager) backed by `/api/agent/deliberate`.
4. **Multi-LLM & GraphRAG Engine (`GraphRagExplorer.tsx`, `src/services/multiLlmRouter.ts`, `src/services/graphRagService.ts`)**: Task classifier, prompt-injection scanner, hybrid 64-dim cosine + sparse BM25 retriever, and 2-hop graph traversal with uncertainty warnings.
5. **Career Digital Twin & Global Skill Graph (`CareerDigitalTwin.tsx`, `SkillIntelligenceGraph.tsx`)**: "What-if" skill-acquisition simulator projecting readiness delta, salary impact, and unlocked roles.
6. **Resume Lab & ATS AI (`ResumeLab.tsx`, `src/utils/atsCalculator.ts`)**: Multi-version resume switcher, deterministic keyword extraction/density scoring, and AI bullet improvement.
7. **Job Match Engine & Placement Eligibility (`JobMatchEngine.tsx`, `src/utils/eligibilityChecker.ts`)**: Audits CGPA, graduation batch, and active backlogs alongside Kanban application tracking.
8. **Skill Verification Centre (`SkillVerificationCentre.tsx`, `src/utils/codeSandbox.ts`)**: Technical quizzes and an in-browser TypeScript-stripping JavaScript challenge runner (`runCodingChallengeTests`).
9. **AI Interview Arena 2.0 + Google Calendar Sync (`InterviewArena.tsx`, `ScheduleInterviewModal.tsx`, `src/services/calendarSyncService.ts`)**: Timed simulations with dual scoring, interactive slot/custom-role scheduler modal, and one-click OAuth Bearer push to `https://www.googleapis.com/calendar/v3/calendars/primary/events`.
10. **AI Career Mentor (`AICareerMentor.tsx`)**: Multi-turn Gemini mentorship via `/api/gemini/chat` with engineering persona selection.
11. **Project Studio & GitHub Intelligence (`ProjectStudio.tsx`, `src/services/githubService.ts`, `src/utils/urlValidator.ts`)**: Live GitHub REST API v3 audit, HTTP(S)-sanitized portfolio projects, 100-point rubrics, and 1K/2K/4K architecture asset generation via `/api/gemini/image`.
12. **Verifiable Talent Marketplace & AI Co-Founder (`TalentMarketplace.tsx`, `ProjectCoFounder.tsx`)**: Deterministic credential digest export (`W3C Verifiable Credentials Standard v2.0`), Blind Hiring filter mode, persisted fast-track interview invites, and architecture generator.
13. **Enterprise BI Hub & Zero-Trust Security Console (`StartupAnalytics.tsx`, `SecurityConsole.tsx`)**: Cohort retention tables (`30d` / `90d` / `1y`), Web Crypto sandbox token rotation (`ss_sandbox_demo_*`), rate-limit probe simulation, and filterable audit logs.
14. **Progress, Roadmaps & Admin Modules (`CareerModulesView.tsx`, `DsaAndSpacedRepetition.tsx`)**: Career DNA, DSA & Leitner flashcards, peer squads (`localStorage`-persisted), printable career transcript, Career Calendar, and Firebase Admin RBAC overview.

---

## Architecture & Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Recharts, Three.js, Lucide Icons
- **Server Middleware / Proxy:** Vite Node middleware delegating `/api/*` to `server/geminiHandler.ts` (`@google/genai`)
- **Database & Auth:** Firebase Authentication (Google Sign-In + `https://www.googleapis.com/auth/calendar.events`) & Cloud Firestore with IndexedDB multi-tab cache (`src/services/firebaseService.ts`)
- **Security Rules:** `firestore.rules` enforcing UID-scoped `/users/{userId}/*` isolation and admin governance

### Server API Routes (`server/geminiHandler.ts`)
- `GET /api/health` — Readiness/health status (`ok`, `geminiConfigured`, `uptimeSec`, `timestamp`)
- `POST /api/gemini/generate` — Structured/unstructured text generation with fallback
- `POST /api/gemini/chat` — Multi-turn conversational mentorship (history bounded to last 40 turns)
- `POST /api/gemini/image` — Image generation (`1K`/`2K`/`4K`, aspect ratio allowlist, SVG blueprint fallback)
- `POST /api/agent/deliberate` — Role-scoped deliberation across the 10-agent system

---

## Environment Variables (`.env.example`)

| Variable | Required | Scope | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Recommended | Server-only | Enables live Gemini responses on `/api/gemini/*` and `/api/agent/deliberate`. Without it, deterministic fallbacks keep workflows usable. |
| `APP_URL` | Optional | Server/CORS | Allowed origin for CORS verification alongside localhost dev origins. |

> Firebase public client configuration lives in `firebase-applet-config.json`. Never commit `.env` or secret credentials.

---

## Local Development, Build & Testing

### Prerequisites
- Node.js `>= 20.x`
- npm `>= 10.x`

### Setup & Run
```bash
npm install
npm run dev
```
App runs on `http://localhost:3000`.

### Automated Tests & Typechecks
```bash
# Run all unit & server API tests via Node native test runner
npx --yes tsx --test $(find src server -name '*.test.ts' | sort | tr '\n' ' ')

# TypeScript static check
npm run lint

# Production bundle build
npm run build

# Serve production bundle + /api/* preview middleware on port 3000
npx vite preview --port 3000 --host 0.0.0.0
```

---

## Known Limitations & Operational Notes
- **External AI / Workspace Tokens**: Without `GEMINI_API_KEY`, server endpoints automatically serve deterministic structured fallbacks. Google Calendar one-click sync requires interactive Google Sign-In in the browser to obtain an in-memory OAuth access token.
- **Unauthenticated Persistence**: Before Google Sign-In, user edits persist cleanly in browser `localStorage` and local component state; Firestore subcollection sync activates automatically once authenticated (`auth.currentUser`).
- **Enterprise / Marketplace Datasets**: `StartupAnalytics`, `TalentMarketplace` candidate profiles, and `SecurityConsole` sandbox tokens are demonstration intelligence sandboxes (clearly labeled non-production).

---

## Additional Engineering Documentation
- [Architecture, PRD, Design System & Release/Rollback Checklist](./docs/ARCHITECTURE_PRD_OPERATIONS.md)
- [Developer Ownership Learning Guide & Exercises](./docs/LEARNING_GUIDE.md)
- [Technical Interview Preparation Package](./docs/INTERVIEW_PREP.md)
