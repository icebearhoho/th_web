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

## Specification problems (not AI code, logged so they are not repeated)

| Exercise | Problem | Decision |
|----------|---------|----------|
| 2.1 / 2.2 | Slide 13 (exercise) and contract slide 26 disagree on the hook's shape and event names | Slide 13 (the exercise) wins; the hook is `useRealtimeRoom(roomId, onMessage)` with deps `[roomId]` |
| 3.2 | Slide 16 asks for "Tailwind CSS Modules", which is not a real tool, plus styled-components and phosphor-react, which this project never used and `project-rules.md` forbids | Only the icon swap applies: `lucide-react` replaces the text glyphs |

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
