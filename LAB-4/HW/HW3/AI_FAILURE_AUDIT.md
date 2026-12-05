# AI_FAILURE_AUDIT — Lab 4 HW3

| # | Area | Potential AI Hallucination / Anti-Pattern | Engineering Verification & Fix |
| :--- | :--- | :--- | :--- |
| 1 | SLA Timer | `setInterval(() => setSeconds(s => s - 1), 1000)` | Drifts when browser tab is backgrounded. Replaced with `targetTimestamp - Date.now()` + `visibilitychange` resync. |
| 2 | Form Validation | `useEffect` watching form fields to set `errors` state | Replaced with synchronous `validateAppeal(values)` inside `AppealFormContext` render pass. |
| 3 | Routing | React Router v5 `<Switch>` / `match.params.playerID` | Used React Router v7 `<Routes>`, `<Route path="dossier/:playerID">`, and `useParams()`. |
