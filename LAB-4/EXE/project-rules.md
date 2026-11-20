# LAB 4 — AI GOVERNANCE RULES

1. STACK: React 19 + Vite + plain JSX (ES2024) + React Router v7 (pinned `react-router@7`).
   Builds on Lab 3. Import router APIs from `'react-router'`.
2. NO LEGACY APIS: never use `<Switch>`, `<Redirect>`, `exact`, `activeClassName`,
   `component=` on routes, `defaultProps`, class components, `import * as React`,
   `window.alert`, react-media, typeface-roboto, @material-ui/core v4.
3. SEMANTIC HTML: no `<div>` where a semantic element exists (main, section, article, nav,
   header, hgroup, dl/dt/dd, ul/li, output). A `<div>` is allowed only as a pure layout
   wrapper (e.g. a CSS Grid frame).
4. CONTRACT-FIRST LOOP: [1] contract -> [2] failing test -> [3] minimal implementation
   -> [4] refactor. Every commit has one scope and a conventional message.
   Tests: Vitest + React Testing Library. Every feature starts with a failing `test:` commit.
5. ROUTING: `React.lazy` is declared at module level (never inside a component).
   Every lazy route sits inside `<Suspense>`. Layouts render children with `<Outlet />`.
   Active links use `NavLink className={({ isActive }) => ...}`; a NavLink to `/` must use `end`.
   IDs come from `useParams()`; a missing record renders an explicit 404 (`role="alert"`).
6. ZERO LAYOUT SHIFT: skeleton fallbacks have the same dimensions as the real content (CLS = 0).
   Loading UI carries `aria-busy="true"` and `aria-live="polite"`.
7. STATE HYGIENE: immutable updates only. Derived data and validation errors are computed
   during render. Never chain `useEffect` to sync state or validate forms.
8. A11Y FORMS: `<label htmlFor={id}>` with `useId()`, `aria-invalid`, `aria-describedby`
   linked to the error element (`role="alert"`).
9. EFFECT CLEANUP: every timer, listener or fetch inside `useEffect` returns a cleanup
   (`abort()` for fetch). No `didCancel` boolean flags.
10. KEYS: stable entity ids only. Never the array index or the display text.
11. SECURITY: HTTPS only, no `dangerouslySetInnerHTML`. No secrets in source; use
    `process.env` and commit only `.env.example`.
12. BUTTONS: always `type="button"` unless it submits a form.

## Contracts

### Exercise 1.1 — lazy PersonDetail route
- `src/data/people.js`: `people: Array<{ id: string, name: string, role: string, age: number, iq: number }>`.
  Ids are stable strings (`'sp-1'` ...).
- `src/pages/PersonDetail.jsx`: **default export** `PersonDetail({ people })`.
  Reads `:id` with `useParams()`. Found -> `<dl>` with Name, Role, Age, IQ.
  Not found -> `<p role="alert">404: Person Not Found</p>`. Never throws.
- `src/components/PersonDetailSkeleton.jsx`: named export. `aria-busy="true"`,
  `aria-live="polite"`, hidden text "Loading person details…". Same box as the real view
  (`min-height: var(--detail-min-height)`, padding, border) so CLS = 0.
- `src/App.jsx`: `const PersonDetail = lazy(() => import('./pages/PersonDetail.jsx'))` at module
  level. Route `/people/:id` wraps it in `<Suspense fallback={<PersonDetailSkeleton />}>`.
- Acceptance: `PersonDetail` is a separate JS chunk in `npm run build`; CLS = 0 on a direct
  load of `/people/sp-1`.

### Exercise 1.2 / 1.2.1 — Router v7 layout
- `src/components/AppLayout.jsx`: named export `AppLayout`. Returns a Fragment with
  `<header>` (h1 + `<nav aria-label="Main">`) and `<main>` containing `<Outlet />`.
- Nav links are `NavLink` with a `to` prop and
  `className={({ isActive }) => (isActive ? 'active-link' : 'link')}`. Home uses `end`.
  NavLink sets `aria-current="page"` itself.
- `src/pages/Home.jsx`, `About.jsx`, `NotFound.jsx`: named exports.
  `Home({ people })` shows "Select a person." and one `Link` per person.
  `NotFound` renders `<p role="alert">404: Page Not Found</p>`.
- `src/App.jsx`: contains only `<Routes>`. Layout route `path="/"` with
  `element={<AppLayout />}` and children: index -> Home, `about` -> About,
  `people/:id` -> lazy PersonDetail inside Suspense (the layout stays mounted while the
  chunk loads), `*` -> NotFound.
- `src/main.jsx` owns `<BrowserRouter>`; tests use `<MemoryRouter>`.
- Acceptance: only the current NavLink has `aria-current="page"`; the layout also wraps the
  404 route; no console warnings.