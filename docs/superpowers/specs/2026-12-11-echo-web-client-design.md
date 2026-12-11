# ECHO 2.0 Web Client Design

## Intent

Complete the unfinished ECHO 2.0 application described in [PRD.md](../../../PRD.md). The user supplied PRD specifies React, MUI, Vite, Recharts, and a C++17 Crow REST API. The existing C++ engine remains the only source for simulation decisions and scores.

## Current state

- The C++17 engine, five scenario definitions, local profile/history files, Crow API handlers, and frontend dependencies already exist.
- The API exposes health, dashboard, profile CRUD, scenarios, standard/butterfly/comparison simulations, analytics, history, reports, and settings.
- The frontend contains a theme, sidebar layout, API client, and dashboard component, but lacks its `main.jsx` entry point and the other required pages.
- The existing history format keeps the chosen action and profile snapshot, but not an ID or per-action scores; that is insufficient for the PRD's history detail and saved-score analytics.
- The working tree already contains user edits in `PRD.md` and `src/fileio.*`, plus untracked API/frontend/vendor files. Preserve and build on them.

## Goals

- Make all required navigation destinations usable and connected to real API data.
- Complete profile management, scenario browsing, simulation, controlled one-factor Butterfly Effect, profile comparison, analytics, history, reports, and settings.
- Present actual engine output and explain its action scores and returned contributions without client-side formula copies or fabricated confidence values.
- Add clear loading, empty, offline, success, validation, and destructive-action states.
- Provide a repeatable Windows build/launch path and update the usage documentation.

## Non-goals

- Replacing or changing the C++ decision formula, adding scenarios, adding PDF export, authentication, cloud storage, machine learning, or external services.
- Rewriting the existing console application or changing existing profile/history files without a backward-compatible reason.

## Decisions

- Use the appended React + MUI + Vite + Recharts + C++17 Crow direction in the pasted PRD; it supersedes the earlier Qt-only stack in that attachment.
- Keep the current route contract and use existing endpoint responses. Simulation forms request no state mutation by default and let users separately choose whether to save history or a text report.
- Read scenario names, descriptions, conditions, and actions from the API. Do not make a scenario editor.
- Show only historical fields actually persisted by the current history format. Do not reconstruct old scores from profiles that may have since changed.
- Keep all local data under the repository's existing `data/` structure. Extend new history rows with a unique simulation ID and the engine-returned action/raw scores, while continuing to read old rows and marking their unavailable scores as absent. The API should listen on loopback for local use.
- Work in the existing checkout to preserve the pre-existing uncommitted user work; do not stage or commit that work.

## Acceptance

Every primary navigation item opens a working module. Users can create, edit, search, filter, and deactivate profiles; inspect all five scenarios; run and save actual engine results; compare one-factor baseline/modified runs and multiple profiles; analyze saved records; browse/delete history; generate and view text reports; and use settings. Empty or unavailable data is stated plainly. The frontend production build and C++ API build both complete, and the README explains the local launch flow.
