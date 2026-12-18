# LAB 6 — TASK DECOMPOSITION (WBS)

## Block 1 — Setup
- [x] 0.1 LAB6 branch, React 19 + Vite + TypeScript strict configs, Vitest + Testing Library + Zod + Oxlint
- Commit: `chore: init LAB6 branch, react19 typescript strict vite and vitest setup`
- [x] 0.2 project-rules.md, TASK_DECOMPOSITION.md, AI_FAILURE_AUDIT.md
- Commit: `docs: add lab6 governance files`

## Exercise 0.1 — React 19 createRoot, TS Strict & Auth Hygiene (Part 1, Exercise 0.1)
- [x] 0.1.1 Core Runtime & Auth Hygiene: React 19 `createRoot` entry (`main.tsx`), Firebase v10+ modular SDK (`VITE_*` secret isolation), `useAuthUser` single-subscription `useEffect([])` (eliminating `[user, username]` keystroke storms), and strict TypeScript + Zod auth schemas (`loginSchema`, `registerSchema`)
- Commits: `test(ex0.1.1): add failing tests for createRoot, modular firebase, useAuthUser and zod auth schemas` -> `feat(ex0.1.1): react19 createRoot, modular firebase, useAuthUser and zod auth schemas`
- [x] 0.1.2 Accessible Auth Modal: native `<dialog>` `AuthModal` with `useId()` linked `<label htmlFor>` fields, native `<form onSubmit>` wired to Zod + modular Firebase auth, zero obsolete `<center>` tags
- Commits: `test(ex0.1.2): add failing tests for accessible dialog AuthModal` -> `feat(ex0.1.2): accessible dialog AuthModal, App header and WCAG styles`

## Exercise 0.2 — Native FormData, Stable Keys & Delta Feed Sync (Part 1, Exercise 0.2)
- [x] 0.2.1 Native FormData Client & Delta Sync Hook: strict `PostProps`/`StoryProps` types, native browser `FormData` upload client (no Node `'form-data'`, no manual boundary header, fixing legacy `postDat` typo), and `usePusherDelta` (`_id` deduplication prepend, no full `/posts` refetch, `unbind_all()` + `disconnect()` cleanup)
- Commits: `test(ex0.2.1): add failing tests for native FormData uploads and usePusherDelta` -> `feat(ex0.2.1): strict feed types, native FormData client and usePusherDelta hook`
- [x] 0.2.2 Stable Keys & Accessible Post Stream: `PostCard` and `PostStream` with `key={post._id}`, zero JSX `console.log`, semantic `<button type="button">` controls (Like, Verify, Share) with dynamic `aria-pressed` & `aria-label` replacing `<div className="post__option">`
- Commits: `test(ex0.2.2): add failing tests for stable-key PostStream and semantic button actions` -> `feat(ex0.2.2): PostCard, PostStream, seed dossiers and delta-synced feed UI`

## Sprint 1 — #JusticeForHimassTanVuu Social Evidence Feed (Part 1, Sprint 1)
- [x] S1.1 Deliverable Component Shells: `<StoriesStrip />` (Himass & TanVuu player incident logs, `StoryProps`, stable keys) and `<EvidenceUploadForm />` (native `<form onSubmit>`, `useId()` labels, native `FormData` upload)
- Commits: `test(s1.1): add failing tests for StoriesStrip and EvidenceUploadForm` -> `feat(s1.1): implement StoriesStrip and EvidenceUploadForm deliverable shells`
- [x] S1.2 Feed Shell Integration & WCAG 2.2 AA Verification: wire `App.tsx` with `AuthModal`, `<StoriesStrip />`, `<EvidenceUploadForm />`, `<PostStream />`, `usePusherDelta`, seed incident dossiers, WCAG 2.2 AA styles, and verify zero console warnings / zero missing keys (`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`)
- Commits: `test(s1.2): add failing integration tests for Sprint 1 Social Evidence Feed shell` -> `feat(s1.2): integrate #JusticeForHimassTanVuu social evidence feed shell and WCAG styles`
