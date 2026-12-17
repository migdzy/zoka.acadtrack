# AcadTrack — Project Rules for Coding Agents

## Architecture
- Static, no-build-step app using HTML + Tailwind CSS via CDN + vanilla JavaScript.
- Scripts are loaded in `index.html` using classic `<script src="..." defer>` tags sharing global scope.
- **Do NOT** use ES module `import`/`export`, `require()`, npm packages, bundlers, or TypeScript.
- **Do NOT** change image paths (`cutout.png`, `no_bg.png`) or remove `'use strict';` from JS files.

## File Map & Load Order
1. `js/constants.js` — `STORAGE_KEY`, shared constants, `uid()`, `escapeHtml()`, time helpers, `showToast()`
2. `js/defaults.js` — default templates, honor rules, calendar settings, `createSeedState()`
3. `js/state.js` — `state`, `activeTab`, `normalizeState()`, `loadState()`, `saveState()`, active getters
4. `js/grading.js` — assessment naming, class grade/GPA, term GPA, honors, and cumulative math
5. `js/calendar.js` — Tab 1 schedule/calendar rendering and customization UI sync
6. `js/planner.js` — Tab 6 draft schedules and time-conflict detection
7. `js/export-png.js` — HTML5 Canvas PNG export (current view & 9:16 mobile portrait)
8. `js/views.js` — global selectors, tab routing (`renderActiveTab()`), Tabs 2–5 rendering
9. `js/modals.js` — modal open/close and renderers
10. `js/events.js` — `bindEvents()` (event listeners and delegation)
11. `js/app.js` — `init()` bootstrap on `DOMContentLoaded`

## Data Safety Rules (Critical)
- **Never rename** `STORAGE_KEY` (`'acadtrack_state_v1'`).
- Any new property added to `state`, years, terms, classes, or assessments **must** have a safe default handled inside `normalizeState()` in `js/state.js` so old `localStorage` data and old `.json` backups still load without errors.
- Always call `saveState()` after mutating `state`, and re-render via `renderActiveTab()` (or the tab's render function).
- Always wrap user-entered strings in `escapeHtml()` before inserting into HTML template strings.

## Workflow
- Keep edits minimal and confined to the files needed for the requested feature.
- Do not refactor unrelated code or reformat whole files.
- Before editing, list which files you will modify and whether `normalizeState()` or `index.html` needs updating.
- Whenever adding a new `.js` file, add its `<script ... defer>` tag to `index.html` in the right dependency order.
