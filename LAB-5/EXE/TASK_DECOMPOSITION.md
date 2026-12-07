# LAB 5 — TASK DECOMPOSITION (WBS)

## Block 1 — Setup
- [x] 0.1 LAB5 branch, Vite React 19 configs, Vitest + Testing Library
- Commit: `chore: init LAB5 branch, react19 vite and vitest setup`
- [ ] 0.2 project-rules.md, TASK_DECOMPOSITION.md, AI_FAILURE_AUDIT.md
- Commit: `docs: add lab5 governance files`

## Exercise 0.1 — Pure useReducer & Split Context (slide 7, contract slide 23)
- [x] 0.1.1 Failing tests for appReducer and the split providers
- Commit: `test(ex0.1): add failing tests for appReducer and split context`
- [x] 0.1.2 Implement appReducer + AppContext + AppProvider (State / Dispatch contexts)
- Commit: `feat(ex0.1): pure appReducer and split AppProvider`

## Exercise 0.2 — Zero-Effect Pagination & Container Queries (slide 8, snippet slide 23)
- [x] 0.2.1 Failing tests for EvidenceGrid (derived slice, totalPages, page buttons, keys, no useEffect)
- Commit: `test(ex0.2): add failing tests for derived EvidenceGrid pagination`
- [x] 0.2.2 Implement EvidenceCard + EvidenceGrid + CSS module (100dvh, @container, 44x44 targets)
- Commit: `feat(ex0.2): zero-effect derived pagination grid`

## Sprint 1 — #JusticeForHimassTanVuu Evidence Dashboard Shell (slide 9)
- [x] S1.1 Failing test: currentPage + SET_PAGE in appReducer (page state lives in the provider)
- Commit: `test(s1): add failing test for SET_PAGE in appReducer`
- [x] S1.2 Implement currentPage + SET_PAGE
- Commit: `feat(s1): add currentPage and SET_PAGE to appReducer`
- [x] S1.3 Failing tests for the shell (App: grid, paging, theme; ThemeToggle reads dispatch only)
- Commit: `test(s1): add failing tests for evidence dashboard shell`
- [x] S1.4 Shell: index.html, main.jsx, App, ThemeToggle, EvidenceSection, evidence data, CSS
- Commit: `feat(s1): responsive evidence dashboard shell`
- [x] S1.5 Manual check: React DevTools Profiler, ThemeToggle does not render on page shift

## Exercise 1.1 — 60fps Vertical Reels & IntersectionObserver (slide 10, contract slide 24)
- [x] 1.1.1 Failing tests: ReelCard (observer, play/pause, consent-free autoplay catch, toggle button), ReelsFeed, Reels.css contract
- Commit: `test(ex1.1): add failing tests for ReelCard and ReelsFeed`
- [x] 1.1.2 Implement ReelCard, ReelsFeed, Reels.css (wiring into App is Sprint 2)
- Commit: `feat(ex1.1): 60fps vertical reels with IntersectionObserver`

## Exercise 1.2 — Express 5 & Mongoose 8 Atomic $inc (slide 11, contract slide 25)
- [x] 1.2.1 Failing tests: EvidenceReel model (schema), PATCH /api/v2/reels/:id/endorse (atomic $inc, 404, errors), source rules
- Commit: `test(ex1.2): add failing tests for EvidenceReel model and endorse route`
- [x] 1.2.2 Implement model, router, app, server entry, .env.example, express + mongoose deps
- Commit: `feat(ex1.2): express 5 atomic endorse endpoint with mongoose 8`
