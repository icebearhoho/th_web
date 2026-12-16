# Deploy on Render (one web service)

Live: https://th-web-n896.onrender.com/

One Node service builds the React app and serves it together with the API, so the pages and
`/api` share one origin (no CORS). Secrets live only in the Render dashboard, never in git.

## 1. Create the service

Render dashboard > New > Web Service > connect the GitHub repo `icebearhoho/th_web`.

| Setting | Value |
|---------|-------|
| Branch | `LAB5-HW` |
| Root Directory | `LAB-5/HW` |
| Runtime | Node |
| Build Command | `npm install --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/v2/reels` |

`--include=dev` matters: with `NODE_ENV=production` a plain `npm install` skips devDependencies,
and `vite` (the build tool) is one of them.

## 2. Environment variables

Set these in the service's Environment tab. Names and placeholders are in `.env.example`.
`VITE_*` values are baked into the bundle at build time, so they must exist before the first build.

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22` |
| `MONGODB_URI` | your Atlas connection string |
| `VITE_PUSHER_KEY` | Pusher app key |
| `VITE_PUSHER_CLUSTER` | for example `ap1` |
| `PUSHER_APP_ID` | Pusher app id |
| `PUSHER_SECRET` | Pusher secret |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_APP_ID` | Firebase app id |

Do not set `PORT`: Render provides it.

## 3. Two settings outside Render

- **Firebase:** Authentication > Settings > Authorized domains > add `<service>.onrender.com`.
  Without it the Google sign-in popup fails on the live site.
- **MongoDB Atlas:** Network Access must allow Render. Render free services have no fixed IP,
  so allow `0.0.0.0/0` for this project, and keep the database user's password strong.
  The change stream also needs the Atlas replica set, which every Atlas cluster is.

## 4. Check the live site

1. Open `https://<service>.onrender.com/`: the reels load.
2. `https://<service>.onrender.com/llms.txt` and `/robots.txt` answer 200.
3. Sign in, send a message in each room, and watch it arrive in the other tab.
4. DevTools > Network > WS: one socket, open across 20+ messages.

A free instance sleeps after inactivity, so the first request after a pause is slow.
