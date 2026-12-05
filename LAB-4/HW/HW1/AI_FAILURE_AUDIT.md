# AI_FAILURE_AUDIT — Lab 4 HW1

| # | Area | Potential AI Hallucination / Anti-Pattern | Engineering Verification & Fix |
| :--- | :--- | :--- | :--- |
| 1 | Routing | React Router v5 `<Switch>` or `useHistory()` | Enforced React Router v7 `<Routes>`, `<Route element={...}>`, and `useSearchParams()`. |
| 2 | Modal | Custom `div` overlay without focus trap or Escape handling | Used native HTML5 `<dialog>` with `dialogRef.current.showModal()` and `onClose` URL sync. |
| 3 | Accessibility | Missing `aria-label` on close button or missing image dimensions | Added explicit `aria-label="Close lightbox"` and `width`/`height` attributes on all `<img>` tags. |
