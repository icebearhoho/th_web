# Project Rules — Lab 4 HW1 (Photo & Evidence Gallery SPA)

- **Router**: React Router v7 (`react-router`) using `<Routes>`, `<Route element={...}>`, `<Outlet />`, `NavLink`, and `useSearchParams()`. Never use React Router v5 (`<Switch>`, `component={...}`, `activeClassName`).
- **Modal Lightbox**: Native HTML5 `<dialog>` element controlled via `useRef` (`showModal()` / `close()`), synchronized with URL query param `?photoId=...`.
- **Accessibility (WCAG 2.2 AA)**: Semantic landmarks (`<header>`, `<nav>`, `<main>`), `<dl>/<dt>/<dd>` for metadata, descriptive `alt` text, `aria-label` on icon-only/close buttons, visible focus rings, and keyboard Escape/Tab support.
- **Performance (100/100 Lighthouse)**: Explicit `width` and `height` on images to prevent CLS, lazy loading for offscreen images, route-level `React.lazy()` + `<Suspense>` where appropriate.
- **Workflow**: Contract-First 4-stage loop (Contract → Fail Test → Implement → Refactor) with atomic conventional commits.
