# LAB 5 — AI GOVERNANCE RULES

1. STACK: React 19 + Vite + plain JSX (ES2024). Builds on Lab 4 (FormContext, zero-effect
   validation, Express 5 + Mongoose 8). Tests: Vitest + React Testing Library.
2. NO LEGACY APIS: never use class components, `defaultProps`, `import * as React`,
   `class=` in JSX, `window.alert`, react-ticker, @material-ui/core v4, styled-components,
   phosphor-react, Firebase v8 namespaces (`firebase.auth()`), Mongoose callbacks or the
   `useNewUrlParser` / `useUnifiedTopology` options.
3. PURE REDUCER: `appReducer(state, action)` is a pure function. No side effects, no
   mutation, no `Date.now()` or `Math.random()` inside it. Every update returns a new object.
4. SPLIT CONTEXT: state and dispatch live in two separate contexts
   (`AppStateContext`, `AppDispatchContext`). A dispatch-only consumer must not re-render
   when state changes.
5. STATE HYGIENE: derived data (filters, pagination slices, totals) is computed during
   render. Never sync state with a chained `useEffect`. The only allowed effect in the
   provider is the DOM synchronisation `dataset.theme`.
6. EFFECT CLEANUP: every timer, listener, observer, socket or fetch inside `useEffect`
   returns a cleanup. Dependency arrays are exact (no state arrays such as `[messages]`).
7. KEYS: stable entity ids only (`_id`). Never the array index.
8. SEMANTIC HTML & A11Y: `<button type="button">` unless it submits; no `<div>` where a
   semantic element exists; touch targets are at least 44x44px.
9. SECURITY: no secrets in source. Keys come from `import.meta.env.VITE_*` (client) or
   `process.env` (server). Commit only `.env.example`.
10. CONTRACT-FIRST LOOP: [1] contract -> [2] failing test -> [3] minimal implementation ->
    [4] refactor. Every commit has one scope and a conventional message.
11. SCOPE: implement only what the exercise slide asks for. No extra pages, routes,
    components, data or styling beyond it.

## Contracts
_Each exercise adds its contract here before its tests are written._
