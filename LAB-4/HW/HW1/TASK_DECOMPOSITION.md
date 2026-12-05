# TASK_DECOMPOSITION — Lab 4 HW1: Photo & Evidence Gallery SPA

## Step 1: Project Scaffold & Governance
- [x] Create `LAB-4/HW/HW1` with React 19, React Router v7, Vite, Vitest, oxlint.
- [x] Add `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example`.

## Step 2: Multi-Route Gallery & Deep Linking (`useSearchParams`)
- [ ] Define `src/data/evidence.js` with categorized photo/evidence items (with explicit dimensions for CLS = 0).
- [ ] Implement `App.jsx` with React Router v7 `<Routes>`, `<Route>`, `<Outlet />`, and `NavLink`.
- [ ] Implement `PhotoGalleryLayout.jsx` with category filter buttons synced to `?category=...` via `useSearchParams()`.

## Step 3: Native `<dialog>` Lightbox & WCAG 2.2 AA
- [ ] Implement `PhotoLightbox.jsx` (or integrated `<dialog ref={dialogRef}>`) synced to `?photoId=...`.
- [ ] Ensure `showModal()` / `close()` focus management, `onClose` URL cleanup, and semantic `<dl>/<dt>/<dd>` evidence metadata.

## Step 4: Verification & Report Screenshots
- [ ] Write Vitest + Testing Library tests for deep-linking, category filtering, and `<dialog>` modal open/close.
- [ ] Run `npm test`, `npm run lint`, and `npm run build`.
- [ ] Capture screenshots for the lab report (Gallery + URL filter, `<dialog>` Lightbox, DevTools/Lighthouse).
