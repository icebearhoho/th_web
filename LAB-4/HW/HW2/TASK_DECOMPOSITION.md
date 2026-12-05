# TASK_DECOMPOSITION — Lab 4 HW2: Interactive Card-Swipe Deck

## Step 1: Scaffold & Governance
- [x] Create `LAB-4/HW/HW2` with React 19, Express, Mongoose 8, Vitest, oxlint.
- [x] Add `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example`.

## Step 2: Express + Mongoose 8 Backend (`server/server.js`)
- [ ] Guard `process.env.MONGODB_URI` and connect without deprecated flags.
- [ ] Implement `GET /api/profiles` (`.lean()`) and `POST /api/swipe` (`Swipe.create` + `try/catch`).

## Step 3: Frontend `SwipeDeck.jsx`
- [ ] Implement dual Keyboard + Pointer swipe listeners.
- [ ] Implement LIFO Undo Stack (`Backspace` / Undo button) and derived Asymmetric Score.

## Step 4: Verification & Screenshots
- [ ] Run `npm test`, `npm run lint`, and `npm run build`.
