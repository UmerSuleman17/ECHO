# ECHO 2.0 Web Client Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Complete the local ECHO 2.0 React application across the required workflows while keeping the existing C++17 engine authoritative.

**Architecture:** A React/MUI shell loads each module from the existing Crow REST API through the Vite `/api` proxy. The C++ API continues to call the existing simulation and persistence functions; the UI displays returned values and only persists when a user chooses to save.

**Tech Stack:** C++17, Crow, React 18, MUI 6, Vite 5, Recharts 2, Node's built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-11-echo-web-client-design.md`; authoritative requirements: `PRD.md`.

## Global Constraints

- Use React.js, Material UI, JavaScript, Vite, Recharts, C++17, Crow, REST + JSON, local file storage, and the existing ECHO core.
- The existing C++ engine is the single source of truth for all simulation calculations.
- The product is an offline-first local application; no external AI, machine learning, login, or cloud storage.
- Keep the five existing scenarios and their current engine definitions.
- Use the dark navy palette from PRD.md: `#101827`, `#1D2B40`, `#26364D`, `#3478F6`, `#16B894`, `#F5A623`, `#E45B68`, `#F4F7FB`, `#9BAAC0`.
- Preserve user changes already present in `PRD.md`, `src/fileio.*`, and untracked frontend/API/vendor files.
- Do not fabricate confidence values, historical scores, chart values, or scenario metadata.

## Review Focus

- Blank or whitespace profile names and numeric fields at/outside permitted ranges → frontend validation rejects invalid submissions and engine/API limits remain authoritative (Task 2).
- API unavailable, malformed response, or empty stored history → show an actionable offline/empty state without fake analytics (Tasks 1 and 4).
- Invalid, duplicate, or stale profile/scenario selection → block invalid form submission and show API errors without losing entered values (Tasks 2 and 3).
- Butterfly request changes more than one factor or mutates the saved profile → use the one-factor API request and test unchanged/changed outcomes without mutating the profile (Task 3).
- History contains an inactive/deleted profile or has no stored score breakdown → render its persisted snapshot and decision safely without dereferencing a current profile or inventing scores (Task 4).

---

### Task 1: Application shell, API states, and dashboard

**Files:**
- Create: `frontend/src/main.jsx`
- Create: `frontend/src/App.jsx`
- Create: `frontend/src/components/LoadingState.jsx`
- Create: `frontend/src/components/EmptyState.jsx`
- Modify: `frontend/src/components/Layout.jsx`
- Modify: `frontend/src/pages/DashboardPage.jsx`
- Modify: `frontend/src/api/client.js`
- Create: `frontend/src/lib/profileUtils.js`
- Create: `frontend/src/lib/profileUtils.test.js`
- Create: `frontend/src/styles.css`
- Modify: `frontend/package.json`

**Interfaces:**
- Consumes: `echoApi.health()`, `echoApi.getDashboard()`.
- Produces: App module keys `dashboard`, `profiles`, `scenarios`, `simulate`, `butterfly`, `compare`, `analytics`, `history`, `reports`, `settings`; profile helper exports `PROFILE_FIELDS`, `validateProfile`, and `filterProfiles`.

- [x] **Step 1: Write failing tests** for `validateProfile` (blank name and out-of-range fields) and `filterProfiles` (case-insensitive search plus archetype filtering); add `"test": "node --test"` to the frontend package scripts.
- [x] **Step 2: Run `npm test` in `frontend/`**; expected: FAIL because `profileUtils.js` does not exist.
- [x] **Step 3: Implement profile helpers and the shell.** Use API health for the engine indicator, real dashboard data for cards/charts/activity, and explicit loading/error/retry/empty states.
- [x] **Step 4: Run `npm test` and `npm run build` in `frontend/`**; expected: all helper tests pass and Vite emits a production bundle.

### Task 2: Profile management and scenario library

**Files:**
- Create: `frontend/src/pages/ProfilesPage.jsx`
- Create: `frontend/src/pages/ScenariosPage.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/api/client.js`
- Tests: `frontend/src/lib/profileUtils.test.js`

**Interfaces:**
- Consumes: Task 1 profile helpers; `getProfiles`, `createProfile`, `updateProfile`, `deleteProfile`, `getScenarios`.
- Produces: `PROFILE_PRESETS` and forms whose profile payload uses `name`, optional `age`, `archetype`, five `0–100` traits, and experience `-50..50`; scenario cards/details use API-provided values and actions.

- [x] **Step 1: Add failing tests** for age `0..120`, archetype preset values, and the edit form preserving values when cancelled.
- [x] **Step 2: Run `npm test`**; expected: the new cases fail before helpers enforce the stated limits/presets.
- [x] **Step 3: Implement profile CRUD.** Include search, archetype filter, editable presets, duplicate-name feedback, optional age, and confirmation before deactivation.
- [x] **Step 4: Implement scenario library/details.** Show category, exact description, environment values, action list/weights from the API, and route users to simulation with the chosen scenario preselected.
- [x] **Step 5: Run `npm test` and `npm run build`**; expected: all helper tests pass and all pages compile.

### Task 3: Simulation, Butterfly Effect, and profile comparison

**Files:**
- Create: `frontend/src/pages/SimulationPage.jsx`
- Create: `frontend/src/pages/ButterflyPage.jsx`
- Create: `frontend/src/pages/ComparePage.jsx`
- Create: `frontend/src/components/DecisionResult.jsx`
- Create: `frontend/src/lib/simulationUtils.js`
- Create: `frontend/src/lib/simulationUtils.test.js`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/api/client.js`

**Interfaces:**
- Consumes: `runSimulation({profileId, scenarioId, saveToHistory, saveReport})`; `runButterfly({profileId, scenarioId, factor, newValue, saveToHistory, saveReport})`; `compareProfiles({profileIds, scenarioId, saveToHistory, saveReport})`.
- Produces: `validateSimulationSelection` and `validateButterflyChange` helpers plus result views that display `predictedAction`, engine scores, explanations, top factors, environmental contributions, experience bias, and saved report/history status directly from API responses.

- [x] **Step 1: Add failing tests** for missing profile/scenario selection, fewer than two comparison profiles, unsupported butterfly factors, and factor-specific limits.
- [x] **Step 2: Run `npm test`**; expected: new workflow guard cases fail before their validation is implemented.
- [x] **Step 3: Implement guided simulation.** Default `saveToHistory` and `saveReport` to false, show a results breakdown, and expose explicit save choices.
- [x] **Step 4: Implement Butterfly Effect.** Clone displayed baseline values, allow one factor to change, call the dedicated API, show unchanged and changed decisions, score deltas, and preserve the stored profile.
- [x] **Step 5: Implement profile comparison.** Require at least two active profiles, evaluate one shared scenario, and display side-by-side decisions, trait radar, and score bars using the returned data.
- [x] **Step 6: Run `npm test` and `npm run build`**; expected: all tests pass and all workflows compile.

### Task 4: Analytics, history, reports, and settings

**Files:**
- Create: `frontend/src/pages/AnalyticsPage.jsx`
- Create: `frontend/src/pages/HistoryPage.jsx`
- Create: `frontend/src/pages/ReportsPage.jsx`
- Create: `frontend/src/pages/SettingsPage.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/api/client.js`
- Modify: `src/common.h`
- Modify: `src/analysis.cpp`
- Modify: `src/fileio.cpp`
- Modify: `src/api/api_server.cpp`
- Create: `frontend/src/lib/historyUtils.js`
- Create: `frontend/src/lib/historyUtils.test.js`
- Create: `tests/api-history-contract.ps1`

**Interfaces:**
- Consumes: `getGlobalAnalysis`, `getHistory`, `deleteHistoryItem`, `clearHistory`, `getReports`, `getReportContent`, `createReport`, `getSettings`.
- Produces: `filterAndSortHistory` and `hasAnalyticsData` helpers; backward-compatible history rows with persisted IDs and engine scores; analytics from saved profiles/history/scores; searchable/filterable/sortable history details; report list/preview/dossier generation; confirmed history clearing and local preference reset.

- [x] **Step 1: Add failing tests** for history filtering/sorting and empty analytics data helpers, including removed profiles and records with no score fields. Add an API history contract test that checks a new saved run exposes its ID and action scores after an API restart.
- [x] **Step 2: Run `npm test`**; expected: new helper cases fail before implementation.
- [x] **Step 3: Extend history persistence compatibly.** Store a unique ID and all engine-returned action/raw scores for new records; keep loading old 13-field records and omit score details for those rows. Expose stored score data through history and global analytics.
- [x] **Step 4: Implement analytics** with radar, action-frequency donut, scenario horizontal bars, action score averages, and activity line; show an empty message when no stored runs exist.
- [x] **Step 5: Implement history** with text search, profile/scenario filters, date sorting, persisted snapshot and score details, and per-record deletion confirmation.
- [x] **Step 6: Implement reports/settings.** List and preview text reports; generate a dossier and analytics text report; show app/version/data locations; confirm clear-history/profile reset and local preference reset.
- [x] **Step 7: Run `npm test`, `npm run build`, and `tests/api-history-contract.ps1`**; expected: all tests pass, all pages compile, and new scores persist after an API restart while old records load without scores.

### Task 5: Local build/launch and documentation

**Files:**
- Create: `start_echo2.bat`
- Modify: `README.md`
- Modify: `Makefile`
- Modify: `src/api/api_server.cpp`
- Modify: `.gitignore`
- Create: `frontend/src/lib/launchConfig.test.js`
- Modify: `frontend/vite.config.js`
- Modify: `frontend/index.html`
- Modify: `frontend/src/theme/theme.js`

**Interfaces:**
- Consumes: frontend production build and API server entry point.
- Produces: an API build target that excludes console `main.cpp`, binds the Crow server to `127.0.0.1`, and a Windows startup script that builds/starts the API and Vite app without replacing existing `build/echo_api.exe`.

- [x] **Step 1: Add a static check** that asserts the new startup target points at `src/api/api_server.cpp` and binds only to loopback; run it and expect failure before the launch configuration changes.
- [x] **Step 2: Add API Makefile target and `start_echo2.bat`.** Keep existing `all`, `run`, and console build behavior intact.
- [x] **Step 3: Update README** with prerequisites, API/frontend launch, local data locations, workflow notes, and educational-simulation limitation.
- [x] **Step 4: Run `npm test`, `npm run build`, and the API build target**; expected: all tests pass, frontend bundle emits, and C++ API executable compiles to a separate filename.
- [x] **Step 5: Run a read-only API smoke check** (`/api/health`, `/api/scenarios`, `/api/dashboard`, `/api/analysis/global`) against the built server; expected: HTTP 200 and five existing scenarios.

### Task 6: Close the final PRD gaps and harden local persistence

**Files:**
- Modify: `src/fileio.cpp`, `src/fileio.h`, `src/api/api_server.cpp`
- Modify: `frontend/src/pages/SimulationPage.jsx`, `frontend/src/pages/ScenariosPage.jsx`, `frontend/src/pages/ProfilesPage.jsx`, `frontend/src/pages/ButterflyPage.jsx`, `frontend/src/pages/AnalyticsPage.jsx`, `frontend/src/pages/ReportsPage.jsx`, `frontend/src/pages/HistoryPage.jsx`, `frontend/src/styles.css`
- Modify: `frontend/src/lib/profileUtils.js`, `frontend/src/lib/profileUtils.test.js`, `frontend/src/lib/simulationUtils.js`, `frontend/src/lib/simulationUtils.test.js`
- Create: `tests/api-safety-contract.ps1`

**Interfaces:**
- Consumes: existing scenario update/reset, standard simulation, profile analysis, and Butterfly API routes.
- Produces: safe report prefixes and contained paths; atomic, error-checked API history writes/deletes/clears; optional noise/state shift, editable session conditions, sign-based experience filters, engine experience-tier analysis, multi-factor and PRD benchmark experiments, and browser print/PDF export.

- [x] **Step 1: Add failing checks** for unsafe report prefixes, failed history save/delete/clear behavior, experience-tier filters, multi-factor Butterfly validation, and API session scenario resets.
- [x] **Step 2: Harden file persistence.** Validate report names in the core, contain report paths, write history through a flushed temporary file and atomic replace, and return errors without mutating in-memory records.
- [x] **Step 3: Expose remaining engine-backed PRD controls.** Add scenario session editing/reset, controlled noise/state shift, multi-factor and benchmark Butterfly modes, experience-tier profile filtering, and per-profile experience impact analysis.
- [x] **Step 4: Complete report outputs.** Add print/PDF view and defer object-URL cleanup until downloads start.
- [x] **Step 5: Run frontend tests/build, API compilation, history contract, and safety/workflow contracts.**

