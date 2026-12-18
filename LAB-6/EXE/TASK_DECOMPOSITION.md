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

## Exercise 1.1 — Replacing Legacy GridFS with Presigned Storage (Part 1, Exercise 1.1)
- [x] 1.1.1 Direct-Upload Client Contract: `src/api/media.ts` implementing the 3-step presigned architecture (`requestPresignedUpload` -> `uploadBinaryWithProgress` direct PUT via `XMLHttpRequest` -> `persistEvidencePost` lightweight JSON metadata POST), strict MIME (`image/jpeg`, `image/png`, `image/webp`) & `<= 5MB` Zod validation, zero `gridfs-stream` and zero storage secrets in client code
- Commits: `test(ex1.1.1): add failing tests for 3-step presigned direct-upload media client` -> `feat(ex1.1.1): 3-step presigned direct-upload client with MIME/5MB validation`
- [x] 1.1.2 Reactive `<ImageUpload />` UI Shell: accessible file dropzone/picker with `useId()`, MIME/5MB guard, 3-step pipeline status indicators (`1. Sign` -> `2. Direct Upload` -> `3. Persist`), and animated progress bar wired into the feed
- Commits: `test(ex1.1.2): add failing tests for reactive ImageUpload direct-storage component` -> `feat(ex1.1.2): reactive ImageUpload component with 3-step pipeline and progress bar`

## Exercise 1.2 — Express 5 Signing API & Multer v2.5 Security (Part 1, Exercise 1.2)
- [x] 1.2.1 Mongoose 8 Post Schema, Magic Bytes & Multer >= 2.3.0 Guardrails: `Post` model (`authorUid`, `mediaUrl`, `caption`, `timestamps: true`, compound index for `.sort({ createdAt: -1 })`), zero `useNewUrlParser`/`useUnifiedTopology`/callbacks, magic-byte binary inspector, `multer >= 2.3.0` (`GHSA-qvfw-j98x-7q72`) with `limits.fileSize <= 5MB`, and presigned URL signer enforcing `ContentType` binding & `expiresIn <= 300s`
- Commits: `test(ex1.2.1): add express5/mongoose8/multer>=2.3 deps and failing security tests` -> `feat(ex1.2.1): Mongoose 8 Post schema, magic-byte validator, multer >=2.3 and presigned signer`
- [x] 1.2.2 Express 5 Authenticated Signing & Posts API: Firebase Bearer ID token middleware (`401` on missing/invalid token), `POST /api/v2/media/sign` (`400` on invalid MIME or `> 5MB`), `POST /api/v2/posts` & `GET /api/v2/posts`, `POST /api/v2/avatar` (multer + magic bytes), and native Express 5 async error middleware without `try/catch` boilerplate
- Commits: `test(ex1.2.2): add failing tests for Express 5 signing, posts and avatar magic-byte routes` -> `feat(ex1.2.2): Express 5 authenticated media signing, posts and avatar magic-byte routes`

## Sprint 2 — Signed Direct Media Upload Pipeline (Part 1, Sprint 2)
- [x] S2.1 End-to-End Authenticated Pipeline: wire `<ImageUpload />` with Firebase Bearer token + `POST /api/v2/media/sign` -> direct binary upload with live progress bar -> `POST /api/v2/posts`, plus runnable Express 5 `server/server.ts`
- Commits: `test(s2): add failing tests for Sprint 2 E2E signed upload pipeline and bundle leak audit` -> `feat(s2): Express 5 server entry, HMAC presigned PUT verification and Sprint 2 E2E pipeline`
- [x] S2.2 Security Audit & Bundle Leak Verification: automated bundle scan verifying zero storage secrets (`R2_SECRET_ACCESS_KEY`, `CLOUDINARY_API_SECRET`) in built `dist/`, HTTP `401`/`400` verification against Express 5, and full test/typecheck/lint/build green run
- Commits: `docs(s2): tick Sprint 2 tasks in task decomposition`

## Exercise 2.1 — Building a Custom MCP Server (v2 SDK) (Part 1, Exercise 2.1)
- [x] 2.1.1 Custom MCP Server Core (`mcp/server.ts`): use `@modelcontextprotocol/server` + `zod/v4` (zero legacy `@modelcontextprotocol/sdk`), register developer tools via `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`, return `{ isError: true, content: [{ type: 'text', text }] }` on expected runtime errors without crashing, and pipe all diagnostics strictly to `stderr` (zero `console.log` to `stdout`)
- Commits: `test(ex2.1): add @modelcontextprotocol/server v2 SDK, WBS update and failing MCP server tests` -> `feat(ex2.1): custom MCP v2 server with stdio and 127.0.0.1 Streamable HTTP transports`
- [x] 2.1.2 Dual Transports (`mcp/stdio.ts` & `mcp/http.ts`): clean stdio entrypoint + Streamable HTTP server bound strictly to `127.0.0.1` with strict `Origin` header validation returning HTTP `403` on origin mismatch
- Commits: `docs(ex2.1): tick Exercise 2.1 tasks and log 2026-07-28 MCP envelope audit entry`

## Exercise 2.2 — ToolLoopAgent, Playwright MCP & DevTools MCP (Part 1, Exercise 2.2)
- [x] 2.2.1 Bounded QA Agent Loop (`agent/qaLoop.ts`): `ToolLoopAgent` bounded by `stopWhen: isStepCount(20)`, human-in-the-loop `toolApproval: { applyPatch: 'user-approval' }` fail-closed gate before writing files, and `@google/genai` integration
- Commits: `test(ex2.2): add @google/genai SDK and failing ToolLoopAgent/MCP QA tests` -> `feat(ex2.2): ToolLoopAgent with stopWhen(20), user-approval gate and Playwright/DevTools MCP config`
- [x] 2.2.2 Browser QA MCP Config & Self-Healing Audit (`agent/mcpConfig.ts`, `agent/qaLoop.ts`): `@playwright/mcp` (`browser_snapshot` A11y tree) + `chrome-devtools-mcp` (LCP/INP, network waterfall, console errors) + custom MCP server connection, producing targeted repair patches gated on human approval
- Commits: `docs(ex2.2): tick Exercise 2.2 tasks in task decomposition`
