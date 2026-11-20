# LAB 4 — TASK DECOMPOSITION (WBS)

## Block 1 — Setup
- [ ] 0.1 Vite React 19 scaffold + react-router v7
- [ ] 0.2 project-rules.md, TASK_DECOMPOSITION.md, AI_FAILURE_AUDIT.md
- Commit: `chore: init react19 router7 vite & rules`
- [ ] 0.3 Vitest + Testing Library, pin react-router v7
- Commit: `chore: add vitest, testing-library and pin react-router v7`

## Exercise 1.1 — Performance & Resiliency (lazy + Suspense)
- [ ] 1.1.1 Contract in project-rules.md
- Commit: `docs: define contract spec in project-rules.md`
- [ ] 1.1.2 Failing tests for the lazy route
- Commit: `test(ex1.1): add failing tests for lazy PersonDetail route`
- [ ] 1.1.3 Implement data, PersonDetail, skeleton, lazy route (tests green)
- Commit: `feat(ex1.1): lazy-load PersonDetail with Suspense skeleton`

## Exercise 1.2 / 1.2.1 — Router v7 syntax & layouts
- [ ] 1.2.1 `<Routes>` / `<Route element>`, nested Layout with `<Outlet />`, NavLink callback
- Commit: `feat(ex1.2): migrate to Router v7 layout with Outlet`

## Exercise 1.2.2 — Master-detail (Sprint 1)
- [ ] 1.2.2a PeopleLayout (sidebar NavLinks + Outlet), CSS Grid `minmax(280px, 1fr) 2fr`
- Commit: `feat: router layout`
- [ ] 1.2.2b PersonDetail via useParams + people.find() + 404 + `<dl>`
- Commit: `feat: detail route handling`

## Exercise 1.3 — Synchronous validation (Sprint 2)
- [ ] 1.3.1 FormContext + useFormContext, SimpleForm derives errors in render (zero useEffect)
- Commit: `feat: form context`
- [ ] 1.3.2 InputField with useId, aria-invalid, aria-describedby
- Commit: `feat: input field validation`
- [ ] 1.3.3 ShowData `<dl>` inspector on valid submit
- Commit: `feat: inspector output`