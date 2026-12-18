# LAB 6 — AI-ASSISTED DEVELOPMENT SESSION LOG

- **Student:** Ngo Quang Nhiem — 24521269
- **Course / Lab:** Web Application Development — Lab 6 (Part 1: Exercises 0.1–2.2 & Sprints 1–2)
- **Date:** 2026-12-18
- **Git Branch:** `LAB6` (branched from `LAB5-HW`)
- **Workspace:** `LAB-6/EXE`
- **Stack:** React 19, Vite 8, TypeScript (`strict: true`), Zod v4, Firebase v10+ Modular SDK, Pusher Channels, Express 5, Mongoose 8, Multer `>= 2.3.0`, `@modelcontextprotocol/server` v2.6.0, `@google/genai`, Vitest 5, React Testing Library, Oxlint

---

## Session Workflow Summary

Every exercise and sprint was developed atomically using a strict **TDD Red -> Green -> Verify -> Commit** loop governed by `project-rules.md`, `TASK_DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md`, with human UI/DevTools verification screenshots captured at each milestone.

---

## Chronological Session Record

### 1. Block 1 — Setup & Governance Documents
- **User Prompt:** Adopt Lab 5's governance document format (`TASK_DECOMPOSITION.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`) and initialize `LAB-6/EXE` starting from Exercise 0.1, splitting each exercise into 2 small steps so report screenshots can be captured incrementally.
- **Actions Completed:**
  - Created git branch `LAB6` from `LAB5-HW`.
  - Scaffolded React 19 + Vite + TypeScript strict (`strict: true`, `noUncheckedIndexedAccess: true`), Vitest + jsdom + React Testing Library + Zod v4 + Oxlint.
  - Authored `project-rules.md`, `TASK_DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md`.
- **Commits:**
  - `c35175a` `chore: init LAB6 branch, react19 typescript strict vite and vitest setup`
  - `187b642` `docs: add lab6 governance files`

---

### 2. Exercise 0.1 — React 19 `createRoot`, TS Strict & Auth Hygiene
- **Step 0.1.1 (Core Runtime & Auth Hygiene):**
  - Replaced legacy `ReactDOM.render` with `createRoot` from `react-dom/client` (`src/main.tsx`).
  - Built Firebase v10+ modular SDK client (`src/lib/firebase.ts`) reading strictly from `import.meta.env.VITE_FIREBASE_*` (zero hardcoded secrets).
  - Built `src/hooks/useAuthUser.ts` using strict `useEffect(..., [])` to eliminate legacy keystroke re-subscription storms.
  - Defined strict TS interfaces (`LoginCredentials`, `RegisterPayload`, `AuthUser`) paired with Zod `loginSchema` and `registerSchema` (`src/schemas/auth.ts`).
  - **Defect Caught #1:** Source-rule test tripped on a comment in `useAuthUser.ts` that literally quoted `useEffect([user, username])`; reworded comment and logged in `AI_FAILURE_AUDIT.md`.
- **Step 0.1.2 (Accessible `<dialog>` `AuthModal` & UI Shell):**
  - User requested visible UI changes for report screenshots.
  - Built native accessible `<dialog>` `AuthModal` (`src/components/AuthModal.tsx`) with React `useId()` linked `<label htmlFor>` inputs, native `<form onSubmit>` Zod validation, zero `<center>` tags, and WCAG 2.2 AA styling (`src/App.tsx`, `src/index.css`).
  - **Defect Caught #2:** Eager `getAuth(app)` crashed app boot and `main.test.ts` when `.env` lacked `VITE_FIREBASE_API_KEY`; guarded with `isFirebaseConfigured` so dev UI boots cleanly without secrets.
  - **Defect Caught #3 (User-flagged + Oxlint):** `oxlint` flagged `react(set-state-in-effect)` on syncing `mode` prop into local state inside `useEffect`; fixed by deriving `activeMode` directly during render (`0 warnings, 0 errors`).
- **UI Verification:** User verified 4 screenshots (initial `createRoot` shell, Register `<dialog>`, Sign In Zod validation alert on `1a@`, and DevTools Elements tree proving `<dialog open>` + `useId()` `<label for>` + `aria-describedby`).
- **Commits:** `915ed96`, `715d8f3`, `eeb599a`, `06cae8b`, `49ba8c5`, `29ae643`

---

### 3. Exercise 0.2 — Native `FormData`, Stable Keys & Delta Feed Sync
- **Step 0.2.1 (Strict Feed Types, Native `FormData` Client & `usePusherDelta`):**
  - Defined strict `PostProps`, `StoryProps`, `EvidenceUploadPayload`, and `postSchema` (`src/types/feed.ts`).
  - Built `src/api/posts.ts` using native browser `FormData` (zero Node `'form-data'`, zero manual `multipart/form-data` boundary header, zero `postDat` typo).
  - Built `mergePostDelta` (`_id` deduplication prepend) and `usePusherDelta` (`src/hooks/usePusherDelta.ts`) with strict `channel.unbind_all()`, `pusher.unsubscribe()`, and `pusher.disconnect()` teardown and zero full `/posts` refetches.
- **Step 0.2.2 (Stable Keys & Accessible `PostCard` / `PostStream`):**
  - Built `src/components/PostCard.tsx` and `src/components/PostStream.tsx` with stable `key={post._id}`, zero JSX `console.log`, and semantic `<button type="button">` actions (Like, Verify, Share) with dynamic `aria-pressed` and `aria-label` replacing clickable `<div className="post__option">`.
  - Added `#JusticeForHimassTanVuu` seed dossiers (`src/data/seedPosts.ts`) and inline SVG favicon in `index.html`.
- **UI Verification:** User verified 3 screenshots (Live Match Evidence Stream, active Like/Verify/Share + toast state, and responsive DevTools Elements overlay showing `135.2 x 44` WCAG touch target and `aria-pressed="true"`).
- **Commits:** `5f087cd`, `a8a5018`, `7a83234`, `5d90de9`, `5bebe93`

---

### 4. Sprint 1 — `#JusticeForHimassTanVuu` Social Evidence Feed
- **Step S1.1 (Deliverable Component Shells):**
  - Built `<StoriesStrip />` (`src/components/StoriesStrip.tsx`) for high-density player incident logs (`StoryProps`, stable keys, expandable detail panel).
  - Built `<EvidenceUploadForm />` (`src/components/EvidenceUploadForm.tsx`) with native `<form onSubmit>`, `useId()` linked labels, Zod caption validation, and native `FormData` upload.
  - **Defect Caught #4:** Testing Library flagged overlapping accessible names between `<section aria-labelledby>` (`Submit Community Evidence Dossier`) and `<label>` (`Evidence Dossier Summary`); shortened heading to `Submit Community Evidence`.
- **Step S1.2 (Full Feed Shell Integration):**
  - Added 5 real-time incident stories (`src/data/seedStories.ts`) and wired `<StoriesStrip />` + `<EvidenceUploadForm />` + `<PostStream />` + `usePusherDelta` in `src/App.tsx` with integration tests (`src/App.test.tsx`).
- **UI Verification:** User verified 3 screenshots (full 3-shell hierarchy, expanded `Himass — 240fps Handcam Sync` story detail, and live community dossier submission prepended via `_id` delta).
- **Commits:** `511b7c6`, `03f2f13`, `c67fc2f`, `a5f9ee2`, `084bd3b`

---

### 5. Exercise 1.1 — Replacing Legacy GridFS with Presigned Storage
- **Step 1.1.1 (3-Step Direct-Upload Client):**
  - Built `src/api/media.ts` implementing `requestPresignedUpload` (`POST /api/v2/media/sign`) -> `uploadBinaryWithProgress` (direct `PUT` via `XMLHttpRequest` with deduplicated monotonic `0..100%` progress) -> `persistEvidencePost` (lightweight JSON `POST /api/v2/posts`).
  - Enforced strict MIME (`image/jpeg`, `image/png`, `image/webp`) and `<= 5MB` validation; verified zero `gridfs-stream` and zero storage secrets in client code.
- **Step 1.1.2 (Reactive `<ImageUpload />` Component):**
  - Built `src/components/ImageUpload.tsx` with 3-stage architecture stepper (`1. Presign URL (<= 300s)` -> `2. Direct Binary PUT` -> `3. Persist CDN JSON`), animated `role="progressbar"`, and immutable CDN URL confirmation banner wired into `src/App.tsx`.
- **UI Verification:** User verified 2 screenshots (initial `Direct Presigned Storage Upload` card and completed 100% progress bar + green 3-stage pipeline + committed CDN URL).
- **Commits:** `7100346`, `8849cec`, `0c1e9e0`, `6a72a53`, `f29a268`, `417da89`

---

### 6. Exercise 1.2 — Express 5 Signing API & Multer v2.5 Security
- **Step 1.2.1 (Mongoose 8 Model & Security Guardrails):**
  - Installed `express@^5.1.0`, `mongoose@^8.13.2`, `multer@^2.3.0` (patching `GHSA-qvfw-j98x-7q72`), and `firebase-admin@^14.5.1`.
  - Built `server/models/Post.ts` (`authorUid`, `mediaUrl`, `caption`, `timestamps: true`, descending `createdAt: -1` compound indexes, zero deprecated Mongoose 5 flags).
  - Built `server/lib/magicBytes.ts` (JPEG/PNG/WebP binary signature verification), `server/lib/signer.ts` (`ContentType`-bound HMAC-SHA256 signer enforcing `expiresIn <= 300s` & `<= 5MB`), and `server/middleware/avatarUpload.ts` (`multer.memoryStorage()` + `limits.fileSize <= 5MB` + magic-byte guard).
- **Step 1.2.2 (Express 5 Authenticated Routes):**
  - Built `server/middleware/verifyFirebaseToken.ts`, `server/routes/media.ts`, `server/routes/posts.ts`, and `server/app.ts` using native Express 5 `async/await` error forwarding (zero `try/catch` boilerplate).
- **Verification:** User ran `npx vitest run server/ --reporter=verbose` — **13/13 backend security tests passed** (`401` missing/forged token, `400` `> 5MB` / invalid MIME / spoofed `.exe`-as-`.png`, `200` signed URL, `201` post commit, Express 5 native `500` async rejection forwarding).
- **Commits:** `d6ff8e0`, `61273b6`, `0c8a04c`, `ae4467a`, `85bf613`

---

### 7. Sprint 2 — Signed Direct Media Upload Pipeline
- **Implementation:**
  - Added runnable `server/server.ts` (`npm run server` via native Node 24 TypeScript support) connecting cleanly to Mongoose 8 without deprecated options.
  - Added constant-time `verifyPresignedSignature` (`timingSafeEqual`) and local dev signed-PUT verification (`PUT /api/v2/storage/put`) rejecting tampered signatures with `403`.
  - Built `server/securityAudit.test.ts` testing full E2E `Sign -> Direct PUT -> Persist JSON -> Fetch` AND scanning built `dist/assets/*.js` to prove **zero leaked storage secret keys**.
- **Verification:** User verified both screenshots: `npm run build` + `server/securityAudit.test.ts` (3/3 passed) AND live `curl.exe -i -X POST http://localhost:3001/api/v2/media/sign` returning `HTTP/1.1 401 Unauthorized`.
- **Commits:** `446dc70`, `1a83b3c`, `538bdc5`

---

### 8. Exercise 2.1 — Custom MCP Server (v2 SDK)
- **Implementation:**
  - Installed `@modelcontextprotocol/server@2.6.0` (paired with `zod/v4`, zero legacy v1 `@modelcontextprotocol/sdk`).
  - Built `mcp/server.ts` registering `inspect_component` and `audit_wcag_buttons` via `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`, piping all logs strictly to `stderr`, and returning `{ isError: true, content: [{ type: 'text', text }] }` on missing files or path traversal without terminating.
  - Built `mcp/stdio.ts` (`serveStdio`) and `mcp/http.ts` (`createMcpHandler` bound strictly to `127.0.0.1` with HTTP `403` on `Origin` mismatch).
  - **Defect Caught #5:** `@modelcontextprotocol/server@2.6.0` enforced the 2026-07-28 per-request wire contract (`params._meta` claims + `Mcp-Method` + `Mcp-Name` headers); updated tests to send canonical 2026-07-28 headers and logged in `AI_FAILURE_AUDIT.md`.
- **Commits:** `3a3fe3e`, `50fe71c`, `a76a8fc`

---

### 9. Exercise 2.2 — `ToolLoopAgent`, Playwright MCP & Chrome DevTools MCP
- **Implementation:**
  - Installed `@google/genai`.
  - Built `agent/mcpConfig.ts` wiring `@playwright/mcp` (`browser_snapshot` A11y tree), `chrome-devtools-mcp` (LCP/INP traces, CORS/network waterfall, console errors), local Streamable HTTP MCP (`http://127.0.0.1:3333/mcp`), and `GoogleGenAI`.
  - Built `agent/qaLoop.ts` implementing `ToolLoopAgent` with mandatory `stopWhen: isStepCount(20)` loop containment, fail-closed `toolApproval: { applyPatch: 'user-approval' }` human-in-the-loop mutation gate, and `createSelfHealingQaAgent`.
- **Commits:** `f40d4d9`, `d41f060`, `3c7b684`

---

## Final Verification Snapshot

| Check | Command | Result |
|-------|---------|--------|
| Unit & Integration Tests | `npm test` | **69 passed / 69 total** (19 test files) |
| Strict TypeScript | `npm run typecheck` | **0 errors** (`src/`, `server/`, `mcp/`, `agent/`) |
| Linter | `npm run lint` | **0 warnings, 0 errors** (53 files, Oxlint) |
| Production Build | `npm run build` | **Succeeded** + zero storage secret leaks in `dist/` |
| Audited Defects | `AI_FAILURE_AUDIT.md` | **5 real defects caught, fixed, and logged** |
