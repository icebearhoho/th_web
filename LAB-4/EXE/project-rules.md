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
13. SCOPE: implement only what the exercise slide asks for. No extra pages, routes,
    components, data or styling beyond it. Anything carried over from an earlier exercise
    stays only if that exercise's tests need it.

## Contracts

### Exercise 1.1 — lazy PersonDetail route (slide 9 scope only)
- `src/pages/PersonDetail.jsx`: **default export** `PersonDetail()`, no props.
  Renders `<section>` with an `<h1>Person Detail</h1>`, sized by
  `min-height: var(--detail-min-height)`.
- `src/components/PersonDetailSkeleton.jsx`: named export. `aria-busy="true"`,
  `aria-live="polite"`, hidden text "Loading person details…". Same box as the real view
  (`min-height: var(--detail-min-height)`, padding, border) so CLS = 0.
- `src/App.jsx`: `const PersonDetail = lazy(() => import('./pages/PersonDetail.jsx'))` at module
  level. Route `/people/:id` wraps it in `<Suspense fallback={<PersonDetailSkeleton />}>`.
- Out of scope: people data, `useParams` lookup, `<dl>` fields, 404 for an unknown id.
  They belong to Exercise 1.2.2 (slide 22).
- Acceptance: `PersonDetail` is a separate JS chunk in `npm run build`; CLS = 0 on a direct
  load of `/people/sp-1`.

### Exercise 1.2 / 1.2.1 — Router v7 layout (slide 10 scope only)
- `src/components/AppLayout.jsx`: named export `AppLayout`. Returns a Fragment with a `<nav>`
  (two `NavLink`s: Home with `end`, About) and `<main>` containing `<Outlet />`.
- Nav links: `NavLink` with a `to` prop and
  `className={({ isActive }) => (isActive ? 'active' : '')}`.
  NavLink sets `aria-current="page"` itself.
- `src/pages/Home.jsx`, `About.jsx`: named exports, each only an `<h1>`.
- `src/App.jsx`: contains only `<Routes>`. Layout route `path="/"` with
  `element={<AppLayout />}` and children: index -> Home, `about` -> About, and
  `people/:id` -> lazy PersonDetail inside Suspense (carried over from 1.1).
- `src/main.jsx` owns `<BrowserRouter>`; tests use `<MemoryRouter>`.
- Out of scope: people list, catch-all 404 route, header.
- Acceptance: only the current NavLink has `aria-current="page"`; no console warnings.

### Exercise 1.2.2 — Master-detail directory (Sprint 1, slides 11, 12 and 22)
- `src/data/people.js`: `people: Array<{ id: string, name: string, role: string }>`,
  7 entries with stable ids `sp-1` ... `sp-7`.
- `src/components/PeopleLayout.jsx`: **default export** `PeopleLayout({ people })`.
  `<div className="people-frame">` (the one allowed layout wrapper: a CSS Grid frame) holding
  `<nav aria-label="People" className="sidebar">` and `<section className="content-area">`
  with `<Outlet />`. The nav has one `NavLink` per person: `to={`/people/${p.id}`}`,
  `key={p.id}`, `className={({ isActive }) => (isActive ? 'active-link' : 'link')}`.
  Deviation from slide 22: `<section>` instead of `<main>`, because `AppLayout` already
  provides the page's only `<main>`.
- Grid: `grid-template-columns: minmax(280px, 1fr) 2fr`, collapsing to one column below 40rem.
- `src/pages/PersonDetail.jsx`: **default export** `PersonDetail({ people })`. This replaces the
  Exercise 1.1 version (no props). `useParams()` -> `people.find((p) => p.id === id)`.
  Found -> `<dl>` with Name and Role (`<dt>`/`<dd>`). Missing ->
  `<p role="alert">404: Person Not Found</p>`. Both use the skeleton's box (CLS = 0).
- `src/App.jsx`: route `people` -> `PeopleLayout`, child `:id` -> lazy `PersonDetail` inside
  `<Suspense>`. `AppLayout` gets a People link (no `end`, so it stays active on `/people/:id`).
- Commits (slide 12): `feat: router layout`, `feat: detail route handling`.
- Acceptance: no console warnings; unknown id shows the 404 inside the layout.

### Exercise 1.3 — Synchronous validation engine (Sprint 2, slides 13, 14, 15, 23, 24, 25)
- The slides name no fields or rules, so the form is ours: `name` (required), `email`
  (required, valid format), `subject` (required, at least 5 characters).
- `src/form/validateForm.js`: `validateForm(values) -> { [field]: message }`. One pure function over
  **all** values (so cross-field rules can be added later), never mutates `values`, treats
  whitespace-only as empty. Returns `{}` when valid.
- `src/form/FormContext.js`: plain JS (no JSX). Exports `FormContext = createContext(null)` and
  `useFormContext()`. The context value is `{ values, errors, handleChange }`.
- `src/form/SimpleForm.jsx`: named export. State: `values`, `submitted`, `result`.
  `errors = validateForm(values)` is computed **during render**; zero `useEffect`.
  The context receives `errors` only after the first submit attempt, so the page does not load
  full of red errors. Valid submit stores a snapshot of `values` in `result`.
  `<form noValidate>`, `<button type="submit">`.
- `src/form/InputField.jsx`: named export `InputField({ name, label, ...props })`. Reads
  `values`, `errors` and `handleChange` from `useFormContext()`. `useId()` **per field**:
  `<label htmlFor>`, `aria-invalid={!!error}`, `aria-describedby` -> the error element
  (`role="alert"`) only while there is an error. `...props` is spread onto `<input>`.
- `src/form/ShowData.jsx`: named export `ShowData({ data })`. `<dl>` with a `<div>` per row
  holding `<dt>` (key) and `<dd>` (`String(value)`). Shown in a `<section aria-labelledby>` with an
  `<h2>Submitted data</h2>` only after a valid submit.
- Route `form` -> `SimpleForm` inside `AppLayout`, plus a Form link in the nav.
- Deviations from the slides: slide 25 passes `error` as a prop, but slide 15 asks for context
  contracts, so `InputField` reads the context; slide 14 calls `useId()` once in the provider,
  which would give every field the same id, so it is called in each field; slide 25 never
  spreads `...props`; slide 24 puts JSX in `FormContext.js`. The `autoScrollToError` effect from
  slide 13 is not reimplemented (not asked for).
- Commits (slide 15): `feat: form context`, `feat: input field validation`,
  `feat: inspector output`.
- Acceptance: no `useEffect` in `src/form/`; no console warnings; errors update on the same
  keystroke.

