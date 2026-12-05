# Project Rules — Lab 4 HW2 ('Hen Ho Nhung Khong Yeu' Swipe Deck)

- **Frontend**: Dual Keyboard (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `Backspace`) and Pointer (`onPointerDown`, `onPointerUp`) event listeners.
- **State**: LIFO Undo Stack (`history.slice(0, -1)`) and purely derived Asymmetric Score (`history.reduce(...)`) — zero redundant `useState` for score.
- **Backend**: Express + Mongoose 8 `async/await` only. Never use Mongoose 5 callbacks or deprecated `useNewUrlParser`/`useUnifiedTopology` flags.
- **Security**: Always read `process.env.MONGODB_URI` (never hardcode DB secrets).
