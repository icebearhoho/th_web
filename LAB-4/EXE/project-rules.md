# LAB 4 — AI GOVERNANCE RULES

1. STACK: React 19 + Vite + plain JSX (ES2024) + React Router v7. Builds on Lab 3.
   Import router APIs from `'react-router'`.
2. NO LEGACY APIS: never use `<Switch>`, `<Redirect>`, `exact`, `activeClassName`,
   `component=` on routes, `defaultProps`, class components, `import * as React`,
   `window.alert`, react-media, typeface-roboto, @material-ui/core v4.
3. ZERO DIV-SOUP: main, section, article, nav, header, hgroup, dl/dt/dd, ul/li, output.
4. CONTRACT-FIRST LOOP: [1] contract -> [2] failing test -> [3] minimal implementation
   -> [4] refactor. Every commit has one scope and a conventional message.
5. ROUTING: `React.lazy` is declared at module level (never inside a component).
   Every lazy route sits inside `<Suspense>`. Layouts render children with `<Outlet />`.
   Active links use `NavLink className={({ isActive }) => ...}`.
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
