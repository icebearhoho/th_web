# LAB 5 — TASK DECOMPOSITION (WBS)

## Block 1 — Setup
- [x] 0.1 LAB5 branch, Vite React 19 configs, Vitest + Testing Library
- Commit: `chore: init LAB5 branch, react19 vite and vitest setup`
- [ ] 0.2 project-rules.md, TASK_DECOMPOSITION.md, AI_FAILURE_AUDIT.md
- Commit: `docs: add lab5 governance files`

## Exercise 0.1 — Pure useReducer & Split Context (slide 7, contract slide 23)
- [x] 0.1.1 Failing tests for appReducer and the split providers
- Commit: `test(ex0.1): add failing tests for appReducer and split context`
- [x] 0.1.2 Implement appReducer + AppContext + AppProvider (State / Dispatch contexts)
- Commit: `feat(ex0.1): pure appReducer and split AppProvider`

## Exercise 0.2 — Zero-Effect Pagination & Container Queries (slide 8, snippet slide 23)
- [x] 0.2.1 Failing tests for EvidenceGrid (derived slice, totalPages, page buttons, keys, no useEffect)
- Commit: `test(ex0.2): add failing tests for derived EvidenceGrid pagination`
- [x] 0.2.2 Implement EvidenceCard + EvidenceGrid + CSS module (100dvh, @container, 44x44 targets)
- Commit: `feat(ex0.2): zero-effect derived pagination grid`

## Sprint 1 — #JusticeForHimassTanVuu Evidence Dashboard Shell (slide 9)
- [x] S1.1 Failing test: currentPage + SET_PAGE in appReducer (page state lives in the provider)
- Commit: `test(s1): add failing test for SET_PAGE in appReducer`
- [x] S1.2 Implement currentPage + SET_PAGE
- Commit: `feat(s1): add currentPage and SET_PAGE to appReducer`
- [x] S1.3 Failing tests for the shell (App: grid, paging, theme; ThemeToggle reads dispatch only)
- Commit: `test(s1): add failing tests for evidence dashboard shell`
- [x] S1.4 Shell: index.html, main.jsx, App, ThemeToggle, EvidenceSection, evidence data, CSS
- Commit: `feat(s1): responsive evidence dashboard shell`
- [x] S1.5 Manual check: React DevTools Profiler, ThemeToggle does not render on page shift

## Exercise 1.1 — 60fps Vertical Reels & IntersectionObserver (slide 10, contract slide 24)
- [x] 1.1.1 Failing tests: ReelCard (observer, play/pause, consent-free autoplay catch, toggle button), ReelsFeed, Reels.css contract
- Commit: `test(ex1.1): add failing tests for ReelCard and ReelsFeed`
- [x] 1.1.2 Implement ReelCard, ReelsFeed, Reels.css (wiring into App is Sprint 2)
- Commit: `feat(ex1.1): 60fps vertical reels with IntersectionObserver`

## Exercise 1.2 — Express 5 & Mongoose 8 Atomic $inc (slide 11, contract slide 25)
- [x] 1.2.1 Failing tests: EvidenceReel model (schema), PATCH /api/v2/reels/:id/endorse (atomic $inc, 404, errors), source rules
- Commit: `test(ex1.2): add failing tests for EvidenceReel model and endorse route`
- [x] 1.2.2 Implement model, router, app, server entry, .env.example, express + mongoose deps
- Commit: `feat(ex1.2): express 5 atomic endorse endpoint with mongoose 8`
- [x] 1.2.3 Manual check against Atlas: PATCH twice gives endorsements 1 then 2, unknown id gives 404, malformed id gives 400

## Sprint 2 — Handcam POV Reels & Atomic Petition Counter (slide 12, contract slides 24-25)
- [x] S2.1 Failing tests: GET /api/v2/reels, src/api/reels.js client, ReelCard endorse wiring (server count wins, no rollback, enabled while pending, failure alert)
- Commit: `test(sprint2): add failing tests for reels list, endorse client and ReelCard wiring`
- [x] S2.2 Implement list route, API client, ReelCard endorse button, Vite /api proxy
- Commit: `feat(sprint2): wire ReelCard endorse button to atomic PATCH endpoint`
- [x] S2.3 Failing tests: ReelsSection (loading, list, error, empty) and Reels/Evidence tabs with activeTab in the provider
- Commit: `test(sprint2): add failing tests for ReelsSection and tab navigation`
- [x] S2.4 Implement ReelsSection, SectionTabs, App wiring, 100dvh app column, stress script
- Commit: `feat(sprint2): reels tab loading real reels, plus atomic stress script`
- [x] S2.5 Verification: 50 simultaneous PATCHes took the count from 18 to 68 with unique counts (npm run stress)
- [ ] S2.6 Verification: auto-pause while scrolling quickly between two reels (needs a second reel in Atlas)
## Exercise 2.1 — Killing the WebSocket Leak & Firebase v10+ (slide 13, contract slide 26)
- [x] 2.1.1 Failing tests: useRealtimeRoom (strict [roomId], teardown order, no stale closure) and firebase.js (modular imports, env config)
- Commit: `test(ex2.1): add failing tests for useRealtimeRoom and firebase v10 modular auth`
- [x] 2.1.2 Implement src/hooks/useRealtimeRoom.js and src/lib/firebase.js (+ pusher-js, firebase deps)
- Commit: `feat(ex2.1): leak-free useRealtimeRoom hook and firebase v10 modular auth`

## Exercise 2.2 — Change Streams & Token-Verified API (slide 14, contract slides 27 and 32)
- [x] 2.2.1 Failing tests: Message schema, change stream, verifyFirebaseToken, guarded POST route
- Commit: `test(ex2.2): add failing tests for Message schema, change stream and token guard`
- [x] 2.2.2 Implement Message model, changeStream, pusher, middleware, route, server wiring
- Commit: `feat(ex2.2): message schema, insert change stream to pusher, firebase token guard`
- [x] 2.2.3 Live check: a MongoDB insert reached a Pusher listener (no senderUid in the payload); POST without a token and with a forged token both return 401

## Exercise 3.1 — Read-Only WebMCP Tool (slide 15, contract slide 27)
- [x] 3.1.1 Failing tests: webmcp compat layer, useEvidenceMcp hook, queryClips (read-only searchEvidenceClips)
- Commit: `test(ex3.1): add failing tests for read-only searchEvidenceClips webmcp tool`
- [x] 3.1.2 Implement src/lib/webmcp.js, src/hooks/useEvidenceMcp.js, queryClips, App wiring
- Commit: `feat(ex3.1): read-only searchEvidenceClips tool with webmcp compat layer`

## Exercise 3.2 — Consent-Gated Agent Tool, Rate Limits & llms.txt (slide 16)
- [x] 3.2.1 Failing tests: sendSupportMessage behind requestUserInteraction consent (fail-closed)
- Commit: `test(ex3.2): add failing tests for sendSupportMessage consent gate`
- [x] 3.2.2 Implement src/mcp/sendSupportMessage.js, src/hooks/useSupportMessageMcp.js, src/api/messages.js
- Commit: `feat(ex3.2): sendSupportMessage tool behind a human consent gate`
- [x] 3.2.3 Failing tests: per-route rate limits (read 120, endorse 100, message 10 per minute) and public/llms.txt
- Commit: `test(ex3.2): tests for per-route rate limits and llms.txt, add express-rate-limit`
- [x] 3.2.4 Implement server/rateLimit.js, createApp({ limits }), public/llms.txt
- Commit: `feat(ex3.2): per-route rate limits and public/llms.txt`
- [x] 3.2.5 Failing tests then implementation: lucide-react icons replace glyphs in ReelCard
- Commit: `test(ex3.2): add failing tests for lucide-react icons` then `feat(ex3.2): replace glyph icons with lucide-react`

## Sprint 3 — Real-Time Agentic Web Chat Workspace (slide 17, contract slides 26-27)
- [x] S3.1 Failing tests: messages in appReducer (APPEND_MESSAGE with _id dedupe, CLEAR_MESSAGES)
- [x] S3.2 Implement the reducer actions
- [x] S3.3 Failing tests: useAuthUser hook, ChatWorkspace (realtime wiring, aria-live log, sign-in, composer, failure alert), Chat tab
- [x] S3.4 Implement useAuthUser, ChatWorkspace, Chat.css, Chat tab
- [ ] S3.5 Verification: 1 WebSocket in DevTools Network WS across 10 messages
- [ ] S3.6 Live approval check skipped: WebMCP is not in stable Chrome (needs the testing flag or Canary). Covered by unit tests: no request is sent before the human confirms, and the tool fails closed without a confirm channel

## Homework 1 — #JusticeForHimassTanVuu Telemetry Reels (slide 19, contract slide 30)
- [x] H1.1 Backend: failing tests then implementation for AppealSignature (compound unique index), POST /api/v2/reels/:id/signatures (201, 401, 404, 409 on E11000, atomic $inc only after the insert), GET /api/v2/reels/:id/telemetry, syncOffsetMs field
- [x] H1.2 Telemetry HUD: calcZoneDelta, NOMINAL / MARGINAL / DESYNC badges, RecoilTelemetryHud in ReelCard
- [x] H1.3 Zero-effect evidence filtering by player and tournament stage, AbortController on fetches, wired into the Evidence tab
- [x] H1.4 Verification: duplicate signature returns 409 with no counter change (live curl), HUD and filter screenshots (npm run sign: 201 then 409, count unchanged)

## Homework 2 — Agentic WebMCP Evidence & Chat Copilot (slide 20, contract slide 31)
- [x] H2.1 Tools and defenses (tests first): three typed tools (queryEvidenceTelemetry, compareBanTimeline read-only; draftCommunityAppeal mutating, zod input, consent before staging) and a text sanitizer for untrusted chat content
- [x] H2.2 Registration hook useWebMcpChatTools (guard on modelContext, unregister on unmount), appeal draft in app state, Chat composer shows the staged draft for the human to edit and send
- [x] H2.3 Agent discovery: public/robots.txt and llms.txt updated (new endpoints, tools, 100 requests per minute reads), prompt-injection policy
- [x] H2.4 Verification and audit: tool list check documented as not run live (WebMCP flag not enabled), AI_FAILURE_AUDIT.md updated (@webmcp/runtime import not used, 100 vs 120 limit, PATCH vs POST idempotency, sample ban log)

## Homework 3 — Multi-Room Real-Time Chat & Production Deploy (slide 21, contract slide 32)
- [x] H3.1 Rooms backend (tests first): shared room list (Community Appeal Hub, Hen Ho Nhung Khong Yeu), POST to an unknown room answers 404 before anything is stored, change stream scoped to the known rooms
- [x] H3.2 Room switcher and responsive drawer (tests first): activeRoom in the reducer, drawer with the room list, toggle button with aria-expanded, @container query at 600px, 44px targets, bubble contrast of at least 4.5:1
- [x] H3.3 Verification and deploy: .env.example check done, Lighthouse accessibility 100, 22 live messages in the chat, live deployment on Render: https://th-web-n896.onrender.com/ (DEPLOY.md); 1 WebSocket Network screenshot and audit note still to add

