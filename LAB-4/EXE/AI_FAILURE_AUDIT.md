# AI FAILURE AUDIT — LAB 4

**Student:** Ngo Quang Nhiem — 24521269
**Stack:** React 19 + Vite (plain JSX) + React Router v7
**Method:** Each feature is prompted atomically with `project-rules.md` as context.
Every AI output is reviewed before use. Each bug below is reproduced in Chrome DevTools,
then reverted with `git checkout -- <file>`. Buggy code is never committed.

| # | Exercise | Failure mode | Detected with | Fix commit |
|---|----------|--------------|---------------|------------|
| 01 | Ex1.2 — Router v7 layout | Router v5 `<Switch>` / `component=` / `exact` in a v7 project | Chrome DevTools Console | `b99c087` |

_Failures are added only after they are reproduced and fixed._

---

## Failure #01: Router v5 `<Switch>` in a React Router v7 project

- **Source**: Known hallucination from the course deck (slide 29, item 01): models trained
  mostly on Router v5 code keep writing `<Switch>`, `component={...}` and `exact`. The
  snippet below was typed into `src/App.jsx` as a scratch edit to reproduce it. It was not
  copied from an AI reply in this lab.
- **Typical AI code**:
  ```jsx
  import { BrowserRouter, Switch, Route } from 'react-router';
  import { Home } from './pages/Home.jsx';

  export function App() {
    return (
      <BrowserRouter>
        <Switch>
          <Route exact path="/" component={Home} />
        </Switch>
      </BrowserRouter>
    );
  }
  ```
- **Bug**: `Switch` does not exist in React Router v7 (it was replaced by `<Routes>` in v6),
  so the named import fails when the browser links the module. The same snippet has two more
  v5-isms, `exact` (v6+ matches exactly by default) and `component=` (v6+ uses
  `element={<Home />}`). They never ran, because the import failed first, so their own
  errors were not observed.
- **DevTools Proof**: Vite's terminal printed no error after `npm run dev` (it compiles a
  file only when the browser requests it). Opening `http://localhost:5173/` gave a blank
  page and this Console error (Figure A1):
  ```
  Uncaught SyntaxError: The requested module '/node_modules/.vite/deps/react-router.js?v=0e0b4723'
  does not provide an export named 'Switch' (at App.jsx:1:46)
  ```
  The import fails before React mounts, so no component, error boundary or fallback can
  catch it: the user just sees an empty page.
  (A second Console line, `Unchecked runtime.lastError`, comes from a browser extension and
  is unrelated.)
- **Engineering Fix**: Reverted the scratch edit with `git checkout -- src/App.jsx`. The
  committed code uses the v7 API: `<Routes>` as the container and `element={...}` on each
  route, with a shared layout rendering children through `<Outlet />` (commit `b99c087`).
- **Prevention**: Rule 2 of `project-rules.md` bans `<Switch>`, `<Redirect>`, `exact`,
  `activeClassName` and `component=` on routes, and `react-router` is pinned to v7 so a
  wrong API fails loudly at install and import time.
