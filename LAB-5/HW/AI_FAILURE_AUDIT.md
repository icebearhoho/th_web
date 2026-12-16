# AI FAILURE AUDIT — LAB 5

**Student:** Ngo Quang Nhiem — 24521269
**Stack:** React 19 + Vite (plain JSX), Express 5, Mongoose 8
**Method:** Each feature is prompted atomically with `project-rules.md` as context.
Every AI output is reviewed before use. A failing test is written first, and a defect is
fixed by a separate commit. Buggy code is never committed without its failing test.

## Defects found in this lab

| # | Exercise | Failure mode | Root cause | Detected with | Fix |
|---|----------|--------------|------------|---------------|-----|
| 1 | 2.1 | Test lost its mock calls: `firebase.test.js` asserted `initializeApp` calls made at import | Vitest 5 defaults to `clearMocks: true`, so call history is wiped before each test, after the module import already happened | Red run: the call assertion failed although the code was right | Snapshot the calls right after the import (`initCalls`, `authCalls`); commit `925f9dd` |
| 2 | 2.1 | Lint error `react(no-this-in-sfc)` on a mock written as `function GoogleAuthProvider(){ this... }` | A legacy constructor-function mock, written the pre-class way | `npm run lint` | Replaced by `class GoogleAuthProvider`; commit `425f6db` |
| 3 | 2.2 | Unparseable JSON body returned `500` | No handler for the `entity.parse.failed` error from `express.json()`: a client mistake looked like a server crash | Manual `curl` with a bad body | Failing test `test(ex2.2): add failing test for malformed JSON body returning 400`, then `b23aead` (400 `Invalid JSON body`) |
| 4 | 3.1 | WebMCP code written to the slide's API shape failed on current Chrome: `parameters` instead of `inputSchema`, `navigator.modelContext` only, `unregisterTool` for cleanup | Slide 16 describes an earlier preview of the API; the API changed | Reading the current Chrome WebMCP docs against the slide | Compat layer `src/lib/webmcp.js` (`document.modelContext ?? navigator.modelContext`, unregister through `AbortSignal`); commit `b4153b3` |
| 5 | 3.2 | Intermittent red: `IntersectionObserver is not defined` from `ReelCard` | React runs effects after the DOM commit, and `afterEach(unstubAllGlobals)` had already removed the test stub | Random failure in full `npm test` runs | Inert default observer in `src/test/setup.js`; commit `test: add an inert IntersectionObserver default to stop a late-effect flake` |
| 6 | HW 1.1 | Express route broke the project's own rules: `reels.js` got a `try/catch` and a `findById(` call for the new signature endpoint | The 409 and 404 handling was written inline, the common pattern, instead of in the error middleware | The Ex 1.2 source-rule tests failed (2 tests) right after the implementation | Code fixed, tests untouched: E11000 mapped to 409 in the error middleware, telemetry moved to its own router, `exists()` instead of `findById`; commit `3bf4d2c` |
| 7 | HW 1.2 | Process slip: the HUD implementation was written before the failing-test commit, so commit `8660476` holds both the tests and the code | The implementation was written before the red commit was confirmed | `git commit` output and `git show --stat` | Kept as is and logged here; from H1.3 on, the implementation is written only after the red commit is confirmed |
| 8 | HW 2.1 | Lint warning `no-control-regex` in `src/lib/sanitize.js` | Control characters were matched with a `[\u0000-\u001F]` range | `npm run lint` | Replaced by the Unicode property `\p{Cc}`; tests unchanged and green |
| 9 | HW 3.3 | First Render deploy crashed at start: all three Atlas shards answered `tlsv1 alert internal error`, then Render reported `No open ports detected` | The server connects to MongoDB before it listens, so a refused database connection stops the whole service; the cause was on the Atlas side, not in the code | The Render deploy log | Fixed in the Atlas settings and the service restarted; the live site then answered. The fail-fast start is kept on purpose, so a broken database never serves a half-working API |
| 10 | HW 3.3 | Deploy plan risk, found before the first build: `NODE_ENV=production` makes a plain `npm install` skip devDependencies, and `vite` is one of them | Host defaults, not the code | Reading the build requirements against `package.json` | Build command `npm install --include=dev && npm run build` |

## Specification problems (not AI code, logged so they are not repeated)

| Exercise | Problem | Decision |
|----------|---------|----------|
| 2.1 / 2.2 | Slide 13 (exercise) and contract slide 26 disagree on the hook's shape and event names | Slide 13 (the exercise) wins; the hook is `useRealtimeRoom(roomId, onMessage)` with deps `[roomId]` |
| 3.2 | Slide 16 asks for "Tailwind CSS Modules", which is not a real tool, plus styled-components and phosphor-react, which this project never used and `project-rules.md` forbids | Only the icon swap applies: `lucide-react` replaces the text glyphs |
| HW 2 | Slide 31 imports `@webmcp/runtime`; no such package could be verified | Not installed and not used. The existing compat layer `src/lib/webmcp.js` registers the tools |
| HW 2 | Slide says reads are limited to 100 requests per minute, the lab server allowed 120 | The server limit and `llms.txt` were changed to 100; the tests that pinned 120 were updated |
| HW 1 / 2 | Slide 19 wants the endorse call idempotent with 409, but contract slide 30 puts it on `POST /signatures` | The atomic `PATCH /endorse` stays as it is; the one-signature-per-person rule with 409 lives on `POST /signatures` |
| HW 1 | `calcZoneDelta` is used in the slide but never defined | Defined as the measured recoil minus `zone.baselineRecoilDeg`, rounded to one decimal, `null` without a baseline |
| HW 2 | The slide asks to compare the esports ban log with the handcam proof, but gives no data | `src/data/banLogs.js` is clearly labelled sample data. No real timeline was invented; the real log must come from a source |

## Slide 29: the five known hallucinations

None of the five reached committed code. Each one is guarded by a test that fails if it appears.

| # | Pattern | Guard in this repo |
|---|---------|--------------------|
| 01 | `[messages]` in the socket effect deps | `useRealtimeRoom.test.js`: deps are strictly `[roomId]`; teardown order is checked |
| 02 | Firebase v8 namespaces | `firebase.test.js`: modular imports only |
| 03 | Mongoose callbacks and deprecated connect options | Source-rule tests for the reels router and server |
| 04 | Dead UI packages (`react-ticker`, `@material-ui/core`) | `ReelCard.test.jsx`: source contains neither |
| 05 | A mutating agent tool that runs without consent | `sendSupportMessage.test.js`: no request is sent before the human confirms, and the tool fails closed without a confirm channel |

## Not verified live

- Slide 17's agent-initiated approval flow was not run in a browser: WebMCP is not in stable
  Chrome. It is covered by the unit tests above.
- Homework 3: the live site was checked from outside only for `/`, `/llms.txt` and `/robots.txt`. The API and sign-in were checked by hand in a browser, not by an automated test against the live URL.
- Homework 2: the three WebMCP tools were not listed or called by a real agent in Chrome
  (the `chrome://flags/#enable-webmcp-testing` flag was not enabled). They are covered by
  unit tests: registration and cleanup, consent before staging, fail-closed without a
  confirm channel, and input validation. Staging a draft into the chat composer is tested
  with a fake `document.modelContext`.
