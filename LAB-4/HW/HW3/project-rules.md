# Project Rules — Lab 4 HW3 (Esports Fair-Play Appeal Tribunal)

- **Routing**: React Router v7 `/dossier/:playerID` for `himass` and `tanvuu` with `<NavLink>` and `<Outlet />`.
- **Form Engine**: Synchronous Context-driven validation during render (zero `useEffect` validation waterfalls), `useId()`, `aria-invalid`, `aria-describedby`.
- **SLA Timer**: `useAppealSlaTimer()` synchronized against absolute system clock timestamps (`Date.now()`) + `visibilitychange` listener to prevent tab-drift.
- **Derived Matrix**: Disproportionality matrix computed via `useMemo` during render.
