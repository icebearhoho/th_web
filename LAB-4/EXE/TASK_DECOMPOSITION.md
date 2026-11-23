# LAB 4 — TASK DECOMPOSITION (WBS)

## Block 1 — Setup
- [x] 0.1 Vite React 19 scaffold + react-router v7
- [x] 0.2 project-rules.md, TASK_DECOMPOSITION.md, AI_FAILURE_AUDIT.md
- Commit: `chore: init react19 router7 vite & rules`
- [x] 0.3 Vitest + Testing Library, pin react-router v7
- Commit: `chore: add vitest, testing-library and pin react-router v7`

## Exercise 1.1 — Performance & Resiliency (lazy + Suspense)
- [x] 1.1.1 Contract in project-rules.md
- Commit: no separate `docs:` commit. The contract section was staged together with
  `chore: add vitest, testing-library and pin react-router v7` (`git add .`).
  History was not rewritten.
- [x] 1.1.2 Failing tests for the lazy route
- Commit: `test(ex1.1): add failing tests for lazy PersonDetail route`
- [x] 1.1.3 Implement data, PersonDetail, skeleton, lazy route (tests green)
- Commit: `feat(ex1.1): lazy-load PersonDetail with Suspense skeleton`
- [x] 1.1.4 Trimmed to slide 9 scope in the Exercise 1.2 correction (see 1.2.3).

## Exercise 1.2 / 1.2.1 — Router v7 syntax & layouts
- [x] 1.2.0 Contract in project-rules.md + WBS update
- Commit: `docs: define Exercise 1.2 contract`
- [x] 1.2.1 Failing tests for layout, nested routes, NavLink active state
- Commit: `test(ex1.2): add failing tests for Router v7 layout`
- [x] 1.2.2 AppLayout with Outlet, NavLink callback, Home/About, nested Routes
- Commit: `feat(ex1.2): migrate to Router v7 layout with Outlet`
- [x] 1.2.3 Scope correction. The first 1.1 and 1.2 implementations added people data,
  a `<dl>` with a 404, a header, a people list, a catch-all 404 route and extra classes
  that slides 9 and 10 do not ask for (slide 22 asks for the data, lookup and `<dl>` in
  Exercise 1.2.2). Rule 13 was added and both contracts narrowed. History was not
  rewritten; the correction is three follow-up commits.
- Commit: `docs(ex1.2): narrow contracts to slide scope`
- Commit: `test(ex1.2): align tests with slide scope`
- Commit: `refactor(ex1.2): trim code to slide 9 and 10 scope`
- [x] 1.2.4 AI audit entry: Router v5 `<Switch>` failure reproduced and reverted
- Commit: `docs(audit): add Router v5 Switch failure`

## Exercise 1.2.2 — Master-detail (Sprint 1)
- [x] S1.0 Contract in project-rules.md + WBS update
- Commit: `docs: define Exercise 1.2.2 contract`
- [x] S1.1 Failing tests for sidebar, active link, detail `<dl>` and 404
- Commit: `test(ex1.2.2): add failing tests for master-detail`
- [x] 1.2.2a PeopleLayout (sidebar NavLinks + Outlet), CSS Grid `minmax(280px, 1fr) 2fr`,
  people data comes back here
- Commit: `feat: router layout`
- [x] 1.2.2b PersonDetail via useParams + people.find() + 404 + `<dl>`
- Commit: `feat: detail route handling`

## Exercise 1.3 — Synchronous validation (Sprint 2)
- [x] S2.0 Contract in project-rules.md + WBS update (also ticks the finished Sprint 1 tasks)
- Commit: `docs: define Exercise 1.3 contract`
- [x] S2.1 Failing tests for validateForm and the form engine
- Commit: `test(ex1.3): add failing tests for form engine`
- [x] 1.3.1 validateForm + FormContext + SimpleForm derives errors in render (zero useEffect), /form route
- Commit: `feat: form context`
- [x] 1.3.2 InputField with useId, aria-invalid, aria-describedby
- Commit: `feat: input field validation`
- [x] 1.3.3 ShowData `<dl>` inspector on valid submit
- Commit: `feat: inspector output`
