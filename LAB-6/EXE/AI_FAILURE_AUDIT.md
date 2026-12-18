# AI FAILURE AUDIT — LAB 6

**Student:** Ngo Quang Nhiem — 24521269
**Stack:** React 19 + Vite + TypeScript (`strict: true`), Zod, Firebase v10+ Modular SDK, Pusher Channels
**Method:** Each feature is prompted atomically with `project-rules.md` as context.
Every AI output is reviewed before use. A failing test is written first, and a defect is
fixed by a separate commit. Buggy code is never committed without its failing test.

## Defects found in this lab

| # | Exercise | Failure mode | Root cause | Detected with | Fix |
|---|----------|--------------|------------|---------------|-----|
| 1 | 0.1.1 | Source-rule guard `useAuthUser.test.ts` failed even though `useEffect` used `[]` | Explanatory comment in `useAuthUser.ts` literally quoted the forbidden pattern `useEffect([user, username])`, tripping the regex guard | `npm test` (Vitest red run) | Reworded comment to describe the legacy bug without embedding the raw anti-pattern token |
| 2 | 0.1.2 | `FirebaseError (auth/invalid-api-key)` crashed app boot and `main.test.ts` once `App.tsx` imported `useAuthUser` | `firebase.ts` eagerly called `getAuth(app)` at module load even when `VITE_FIREBASE_API_KEY` was unset in `.env` or isolated tests | `npm test` after wiring `App.tsx` | Guarded Firebase initialization behind `isFirebaseConfigured` so the UI boots cleanly without `.env` and throws a clear config error only on submit; isolated `App` in `main.test.ts` |
| 3 | 0.1.2 | Oxlint warning `set-state-in-effect` in `AuthModal.tsx` | Mirroring the `mode` prop into local state with `useEffect(() => { setActiveMode(mode); setError(null); })` triggers cascading renders | `npm run lint` | Derived `activeMode` directly during render (`onModeChange ? mode : uncontrolledMode`) and cleared `error` inside event handlers instead of an effect |
| 4 | S1.1 | `getByLabelText(/evidence dossier/i)` matched both `<section aria-labelledby>` and `<textarea>` in `EvidenceUploadForm.test.tsx` | Section heading (`Submit Community Evidence Dossier`) overlapped with the textarea's accessible label (`Evidence Dossier Summary`) | `npm test` (Testing Library A11y query) | Shortened section heading to `Submit Community Evidence` so landmark and form field accessible names stay distinct |
| 5 | 2.1 | MCP 2026-07-28 Streamable HTTP returned `400` (`modern-header-without-claim`, `method-header-missing`, `name-header-missing`) | `@modelcontextprotocol/server@2.6.0` enforces the 2026-07-28 wire contract: per-request `params._meta` claims plus `Mcp-Method` and `Mcp-Name` HTTP headers | `npm test -- mcp/server.test.ts` | Sent canonical 2026-07-28 `_meta` keys + `Mcp-Method` / `Mcp-Name` headers and used `responseMode: 'auto'` |

## Specification notes (logged so they are not repeated)

| Exercise | Note | Decision |
|----------|------|----------|
| S1 | Sprint 1 slide references "Part 2, Slide 23 (Full Architecture & Component Specs)" which is not yet attached | Implemented the full contract specified on the Part 1 Exercise 0.1, Exercise 0.2, and Sprint 1 slides (`createRoot`, `PostProps`, `StoryProps`, `<StoriesStrip />`, `<EvidenceUploadForm />`, `<PostStream />`, `usePusherDelta`, WCAG 2.2 AA `<button>` controls with `aria-pressed` & `aria-label`); keep components cleanly typed and modular so any Part 2 Slide 23 field additions drop in cleanly |

## Guarded legacy anti-patterns (Part 1, Exercises 0.1 & 0.2)

None of the legacy bugs or AI hallucinations below are allowed to enter committed code; each is guarded by automated tests.

| # | Legacy / Hallucinated Pattern | Guard in this repo |
|---|-------------------------------|--------------------|
| 01 | `ReactDOM.render` (legacy p.18) | `src/main.test.ts`: asserts `createRoot` from `react-dom/client` and forbids `ReactDOM.render` |
| 02 | `useEffect([user, username])` keystroke auth storm (legacy p.5) | `src/hooks/useAuthUser.test.ts`: asserts `onAuthStateChanged` subscribes once on mount (`[]`) and unsubscribes on unmount |
| 03 | Obsolete `<center>` tag, unassociated `<Input>`, button `onClick` form submit | `src/components/AuthModal.test.tsx`: asserts `<dialog>`, `<label htmlFor>` linked via `useId()`, native `<form onSubmit>`, and zero `<center>` |
| 04 | Firebase v8 namespace (`firebase.auth()`) or hardcoded API keys | `src/lib/firebase.test.ts`: asserts modular `firebase/app` & `firebase/auth` imports and `import.meta.env.VITE_*` |
| 05 | Node.js `'form-data'` import, manual multipart boundary header, `postDat` typo (legacy p.27) | `src/api/posts.test.ts`: asserts native browser `FormData`, zero manual `Content-Type` header, zero `'form-data'` or `postDat` in source |
| 06 | Missing `key={post._id}` (legacy p.23), `console.log` inside JSX ternary, clickable `<div className="post__option">` | `src/components/PostStream.test.tsx`: asserts stable `_id` keys, zero console warnings/logs, and semantic `<button>` elements with `aria-pressed` and `aria-label` |
| 07 | Full `/posts` refetch on Pusher event or missing teardown | `src/hooks/usePusherDelta.test.ts`: asserts `_id`-deduplicated delta prepend, zero `fetch` refetch on event, and `unbind_all()` + `disconnect()` cleanup |
