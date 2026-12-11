# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## ECHO 2.0 – Human Behavior & Decision Simulation System

> **"Every Decision Leaves a Pattern. Every Pattern Tells a Story."**

**Project Category:** Programming Fundamentals – Group Project  
**Version:** 2.0 (Full-Stack Desktop Web Application)  
**Architecture:** React.js + Material UI (MUI) Frontend · C++17 Crow REST API · Existing ECHO Core Engine  
**Prepared:** 11 December 2026  

---

## 1. Executive Summary

**ECHO** is a rule-based human behavior and decision simulation system designed to demonstrate how psychological traits, past experiences, and environmental pressures influence human decisions in challenging real-world situations.

**ECHO 2.0** upgrades the existing C++17 console application into a modern graphical desktop/web experience using **React.js + Material UI (MUI) + Recharts** backed by a **C++17 Crow REST API** that calls the existing ECHO simulation engine directly.

Users can:
- Create, search, filter, and manage virtual human profiles with configurable behavioral attributes.
- Explore the five predefined real-world scenarios and their `[Action × Factor]` decision matrices.
- Run behavioral simulations powered directly by the C++17 decision engine.
- Understand *why* a decision was predicted via dominant factor attribution and experience bias breakdowns.
- Run controlled **Butterfly Effect** experiments by modifying a single behavioral factor and comparing baseline vs. modified outcomes.
- Compare multiple virtual individuals side-by-side under identical conditions.
- Analyze historical simulation patterns using interactive **Recharts** visualizations.
- Review saved simulation history and generate/export `.txt` reports.

**Core Principle:** The existing C++17 decision engine remains the single source of truth. The React frontend never re-implements scoring formulas—every score, explanation, prediction, chart, and report comes from real C++ engine execution and local storage.

---

## 2. Problem Statement

Human decisions are shaped by interacting internal states (fear, trust, stress, energy, curiosity), cumulative experience, and external environmental conditions (danger, time pressure, ambiguity, social pressure). Understanding how a minor shift in one factor flips a decision is difficult when observed solely through static terminal text. ECHO 2.0 solves this by pairing the deterministic C++17 simulation engine with an interactive analytical UI.

---

## 3. Product Objectives

| Objective | Expected Outcome |
|---|---|
| Graphical Experience | Replace terminal-only menus with an interactive React + MUI dashboard |
| Profile Management | Full CRUD, search, filtering, and personality archetype presets |
| Scenario Simulation | Execute simulations across all 5 predefined real-world scenarios |
| Behavioral Analysis | Display dominant factor contributions, experience bias, and environmental modifiers |
| Butterfly Effect | Side-by-side controlled A/B comparison changing one behavioral factor |
| Profile Comparison | Compare two or more profiles under identical scenario conditions |
| Data Visualization | Interactive charts (Radar, Bar, Donut, Line, Horizontal Bar) from stored records |
| Local Persistence | Preserve profiles, simulation history, and `.txt` reports in `data/` |

---

## 4. Target Users

- **Primary Users:** Students and instructors studying programming fundamentals, modular systems, logical decision rules, and simulation concepts.
- **Secondary Users:** Anyone exploring rule-based behavioral modeling and sensitivity analysis.

> **Disclaimer:** ECHO is an educational, rule-based simulation system. It is **not** a scientifically validated tool for psychological diagnosis, clinical assessment, or predicting real-world human behavior.

---

## 5. Confirmed Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | **React.js (JavaScript)** | Component-based interactive UI |
| UI Framework | **Material UI (MUI v6)** | Dark-navy theme, sidebar navigation, sliders, cards, tables, modals |
| Build Tool | **Vite** | Fast development server and production bundling |
| Data Visualization | **Recharts** | Radar, Bar, Donut/Pie, Line, and Horizontal Bar charts |
| Backend | **C++17** | Existing ECHO simulation engine and core logic |
| API Framework | **Crow (C++)** | Embedded HTTP REST + JSON API server |
| Communication | **REST API + JSON** | Connects React frontend to C++17 engine |
| Persistence | **Local File System** | `data/profiles.txt`, `data/history.txt`, `data/reports/*.txt` |

### Technology Restrictions
- **No** Qt, Flutter, or Python backend.
- **No** external AI APIs or machine-learning libraries.
- **No** mandatory online database or user authentication system.

---

## 6. Application Architecture

```mermaid
flowchart TD
    A["User"] --> B["React Frontend"]
    B --> C["Material UI + Recharts"]
    C --> D["REST API (JSON)"]
    D --> E["C++17 Backend - Crow"]
    E --> F["Existing ECHO C++ Engine"]
    F --> G["Decision & Simulation Engine"]
    F --> H["Profile & Scenario Management"]
    F --> I["Behavioral Analysis"]
    E --> J["Local File Storage (data/)"]
```

**Architecture Rule:** The React UI never computes decision scores or factor attributions on the client. All evaluations call the Crow REST API, which invokes `evaluateDecision()`, `loadScenarios()`, `loadProfiles()`, `saveProfiles()`, `recordHistory()`, `saveHistoryRecord()`, and `saveReport()` from the existing C++17 core.

---

## 7. Application Navigation

The application uses a persistent left sidebar (`240px`), compact top header bar, and responsive central workspace (`min 1280×720` target, responsive on smaller screens):

| Navigation Item | Purpose |
|---|---|
| **Dashboard** | Live overview stats, attribute distribution, quick actions, and recent activity |
| **Human Profiles** | Create, view, edit, delete, search, filter, and seed virtual individuals |
| **Scenario Library** | Browse the 5 predefined scenarios, view weight matrices, and adjust session conditions |
| **Run Simulation** | Guided workflow to evaluate a profile in a scenario and inspect full scoring breakdown |
| **Butterfly Effect** | Controlled A/B single-factor (or multi-factor) sensitivity simulator |
| **Compare Profiles** | Compare 2+ profiles under identical scenario conditions with Radar & Bar charts |
| **Behavioral Analytics** | Interactive Recharts visualizations derived from stored simulation history |
| **Simulation History** | Searchable, filterable, sortable history log with detail inspection and delete/export |
| **Reports** | Generate, browse, preview, and download `.txt` reports |
| **Settings** | Application info, version, data paths, reset profiles, and clear history (with confirmation) |

---

## 8. Functional Requirements

### FR-01 — Dashboard
- Displays real statistics computed from stored data: **Total Active Profiles**, **Total Simulations**, **Available Scenarios (5)**, and **Recent Activity**.
- Displays Behavioral Attribute Distribution chart, Most Frequent Scenarios, and Recent Simulation Outcomes.
- Quick action buttons: *Create New Profile*, *Browse Scenarios*, *Run Simulation*, *View History*.

### FR-02 — Human Profile Management
- Operations: **Create**, **View**, **Edit**, **Delete (Deactivate)** with confirmation, **Search** by name/ID, **Filter** by archetype/experience tier, and **Reset/Seed Defaults**.
- Profile attributes aligned with C++ `struct Profile`:
  - `id` (unique integer), `name` (non-empty, pipe-sanitized)
  - Optional UI metadata stored alongside (`age`, `archetype`, `createdAt`) without breaking `data/profiles.txt` compatibility
  - `fear` (`0–100`), `trust` (`0–100`), `stress` (`0–100`), `energy` (`0–100`), `curiosity` (`0–100`)
  - `experience` (`-50` to `+50`)
  - `decisionsMade`, `active`
- Optional **Personality Archetype Presets**: *Cautious*, *Confident*, *Curious*, *Trusting*, *Analytical* (populates sliders while remaining fully customizable).
- Deleting a profile deactivates it (`active = false`) without erasing historical simulation records.

### FR-03 — Scenario Library
- Displays the 5 existing predefined scenarios from `src/scenario.cpp`:
  1. **Emergency Evacuation** (Danger 85%, Time Pressure 90%, Ambiguity 40%, Social 35%)
  2. **Suspicious Activity** (Danger 45%, Time Pressure 30%, Ambiguity 80%, Social 25%)
  3. **Unexpected Danger** (Danger 80%, Time Pressure 65%, Ambiguity 75%, Social 15%)
  4. **Social Interaction** (Danger 10%, Time Pressure 20%, Ambiguity 50%, Social 75%)
  5. **High-Pressure Decision** (Danger 50%, Time Pressure 95%, Ambiguity 60%, Social 80%)
- Displays full description, environmental parameters, available actions, `[Action × (Factor + Experience)]` weight matrix, and *Run Scenario* button.
- Supports session-level environmental condition adjustments and reset to defaults.

### FR-04 — Run Simulation Workspace
- Guided steps: Select Profile → Select Scenario → Review Conditions & Optional Controlled Noise (`enableVariation`) → Click **Run Simulation** → View Results → Optional Save to History / Apply Post-Decision State Shift / Generate `.txt` Report.
- Displays **Predicted Decision**, normalized **Action Scores (`0–100`)**, **Dominant Behavioral Factors**, **Environmental Factors**, **Experience Impact (`expWeights[a] * experience * 2`)**, and **Simulation Summary**.
- **Rule:** Never fabricates confidence percentages or scientific claims; displays only metrics computed by `evaluateDecision()`.

### FR-05 — Butterfly Effect Simulator
- Select Profile + Scenario → View Baseline Simulation `[A]` → Modify **one** behavioral factor (or switch to Multi-Factor / PRD Benchmark preset) → Run Modified Simulation `[B]`.
- Displays Original vs. Modified values, delta, Decision `[A]` vs. Decision `[B]`, action score shifts, and whether outcomes **diverged** or remained **identical**.
- Never overwrites the original stored profile.
- Allows saving results to history and exporting a Butterfly Effect `.txt` report.

### FR-06 — Compare Profiles
- Select 2 or more active profiles + 1 scenario → Evaluates every selected profile under identical conditions using the C++ engine.
- Displays side-by-side decision cards, a **Radar Chart** of profile attributes, and a grouped **Bar Chart** of action scores.
- Supports saving a Dual/Multi-Profile Comparison `.txt` report.

### FR-07 — Behavioral Analytics
- Generates charts strictly from actual stored `data/history.txt` and `data/profiles.txt` records (showing clear empty states when no history exists):
  - **Radar Chart:** Mean or selected profile behavioral attributes.
  - **Bar Chart:** Action score / outcome comparison.
  - **Donut Chart:** Predicted decision distribution.
  - **Line Chart:** Simulation activity & emotional state trends over time.
  - **Horizontal Bar Chart:** Scenario usage frequency.
- Includes **Experience Impact Analysis** comparing Novice (`-40`), Neutral (`0`), and Veteran (`+40`) tiers across all 5 scenarios.

### FR-08 — Simulation History
- Displays saved records (`Timestamp`, `Profile`, `Scenario`, `Predicted Decision`, `Fear/Stress/Energy/Trust/Curiosity/Experience` snapshots).
- Supports search, filter by profile, filter by scenario, sort by date, view detail modal, delete individual records, and export.

### FR-09 — Reports & Export
- Lists, previews, generates, and downloads `.txt` reports from `data/reports/` (Individual Simulation, Butterfly Effect, Profile Comparison, and System Dossier).
- Supports browser print / PDF print view (`window.print()`).

### FR-10 — Settings & Application Information
- Displays ECHO 2.0 version, team credits, motto, storage paths, and guarded actions (Reset Default Profiles, Clear Simulation History) with confirmation dialogs.

---

## 9. UI/UX Design System

- **Visual Direction:** Modern, minimal, analytical, dark-navy desktop aesthetic.
- **Color Palette:**
  - Main Background: `#101827`
  - Card / Panel Surface: `#1D2B40`
  - Elevated Surface / Modal: `#26364D`
  - Primary Blue: `#3478F6`
  - Success: `#16B894`
  - Warning: `#F5A623`
  - Danger: `#E45B68`
  - Primary Text: `#F4F7FB`
  - Secondary Text: `#9BAAC0`
- **Typography:** Inter / Segoe UI (`24–28px` page titles, `17–20px` section headings, `13–15px` body).

---

## 10. REST API Contract (C++17 Crow Server)

| Method & Endpoint | Description |
|---|---|
| `GET /api/health` | Server health, version, and engine status |
| `GET /api/dashboard` | Aggregated statistics, attribute averages, scenario counts, recent history |
| `GET /api/profiles` | List active profiles (with optional metadata) |
| `POST /api/profiles` | Create new virtual profile |
| `PUT /api/profiles/:id` | Update profile attributes |
| `DELETE /api/profiles/:id` | Deactivate profile (preserving history) |
| `POST /api/profiles/reset` | Reset to 4 default archetype profiles |
| `GET /api/scenarios` | List all 5 predefined scenarios + 2D weight matrices |
| `PUT /api/scenarios/:id` | Update environmental conditions for current session |
| `POST /api/scenarios/reset` | Reset scenarios to predefined defaults |
| `POST /api/simulate` | Run standard simulation via `evaluateDecision()` (optional save/state update) |
| `POST /api/simulate/butterfly` | Run controlled A/B Butterfly Effect comparison |
| `POST /api/simulate/compare` | Compare 2+ profiles in the same scenario |
| `POST /api/simulate/batch` | Evaluate all active profiles against one scenario |
| `GET /api/analysis/profile/:id` | Pattern frequency, repeat rate, state trends, and experience impact tiers |
| `GET /api/history` | List simulation history records |
| `DELETE /api/history/:index` | Delete a specific history entry |
| `DELETE /api/history` | Clear simulation history (confirmed in UI) |
| `GET /api/reports` | List saved `.txt` reports in `data/reports/` |
| `GET /api/reports/:filename` | Read contents of a saved report |
| `POST /api/reports` | Generate and save a `.txt` report (Simulation / Butterfly / Comparison / Dossier) |

---

## 11. Codebase Structure

```
ECHO/
├── src/                    # Existing C++17 core engine + Crow API server
│   ├── common.h
│   ├── utils.h / .cpp
│   ├── profile.h / .cpp
│   ├── scenario.h / .cpp
│   ├── decision.h / .cpp
│   ├── analysis.h / .cpp
│   ├── simulation.h / .cpp
│   ├── fileio.h / .cpp
│   ├── ui.h / .cpp
│   ├── main.cpp            # Preserved ECHO 1.0 Console Application entrypoint
│   └── api_server.cpp      # ECHO 2.0 Crow REST API Server entrypoint
├── third_party/            # Header-only Crow + Standalone Asio
├── frontend/               # React + Vite + MUI + Recharts application
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/
│       ├── theme/
│       ├── components/
│       └── pages/
├── data/                   # Shared persistent storage (profiles, history, reports)
├── Makefile
├── build.bat
├── start_echo2.bat         # Builds & launches Crow C++ backend + React frontend
└── PRD.md
```

---

## 12. Team Responsibilities

| Member | Primary Responsibility |
|---|---|
| **Umer Suleman — Leader** | Application architecture, Crow REST API integration, Dashboard, Simulation Workspace |
| **Uzair Ali Pirzada** | Human Profile Management, Scenario Library, UI Components & Theme |
| **Abdullah Khan** | Simulation Results, Butterfly Effect, Profile Comparison, Behavioral Analytics & Testing |
