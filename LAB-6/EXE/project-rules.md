# LAB 6 — AI GOVERNANCE RULES

1. STACK: React 19 + Vite + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Zod runtime validation. Tests: Vitest + React Testing Library + jsdom. Linter: Oxlint.
2. NO LEGACY APIS: never use `ReactDOM.render` (must use `createRoot` from `react-dom/client`), class components, `defaultProps`, `import * as React`, `class=` in JSX, `<center>` or obsolete HTML4 tags, Firebase v8 namespaces (`firebase.auth()`, `firebase/compat`), or Node.js `'form-data'` package in browser client code.
3. STRICT TYPE SAFETY & RUNTIME SCHEMAS: every API payload, auth credential, and component prop (`PostProps`, `StoryProps`, `LoginCredentials`, `RegisterPayload`) uses strict TypeScript interfaces paired with Zod runtime schemas. No `any`, no unchecked casts.
4. AUTH & EFFECT HYGIENE: `onAuthStateChanged` runs once inside `useEffect(..., [])` with its unsubscribe cleanup returned — never depend on keystroke state like `[user, username]`. Every listener, observer, timer, or Pusher socket inside `useEffect` must tear down cleanly (`channel.unbind_all()`, `pusher.unsubscribe(...)`, `pusher.disconnect()`).
5. NATIVE WEB PLATFORM FORM HANDLING: use native `<form onSubmit={...}>` handlers instead of button `onClick` form submission; use native browser `FormData` for multipart uploads without setting a manual `Content-Type: multipart/form-data; boundary=...` header.
6. DELTA FEED SYNCHRONIZATION: incoming Pusher events merge deltas into React state by prepending and deduplicating on `_id` (`usePusherDelta`). Never trigger a full `/posts` refetch on a realtime event.
7. STABLE KEYS & CLEAN JSX: every `.map()` renders stable entity keys (`key={post._id}`, `key={story._id}`), never array indices. Never embed debugging `console.log` inside JSX expressions or ternaries.
8. SEMANTIC HTML & WCAG 2.2 AA A11Y: use native `<dialog>` for modals; associate every `<input>` with `<label htmlFor={id}>` via React's `useId()`; use semantic `<button type="button">` (never clickable `<div className="post__option">`) with dynamic `aria-pressed` and `aria-label` attributes; minimum 44x44px touch targets.
9. SECURITY & SECRET ISOLATION: zero hardcoded API keys or secrets in source. Client configuration comes exclusively from `import.meta.env.VITE_*`. Commit only `.env.example`.
10. TEST-FIRST LOOP: [1] failing test -> [2] minimal implementation -> [3] typecheck + lint + refactor. Every commit has one scope and a conventional message.
11. SCOPE: implement only what the exercise and sprint slides specify. No unrequested routes, dependencies, or fabricated APIs.
