# AI_FAILURE_AUDIT — Lab 4 HW2

| # | Area | Potential AI Hallucination / Anti-Pattern | Engineering Verification & Fix |
| :--- | :--- | :--- | :--- |
| 1 | Mongoose 8 | Deprecated `useNewUrlParser` / `useUnifiedTopology` or `.exec(cb)` callbacks | Used `await mongoose.connect(process.env.MONGODB_URI)` and `async/await` with `.lean()`. |
| 2 | Security | Hardcoded `mongodb+srv://user:pass@...` in `server.js` | Enforced `if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing')` and `.env.example`. |
| 3 | Derived State | Storing `score` in a separate `useState` + `useEffect` | Computed `score` synchronously from `history.reduce(...)` during render. |
