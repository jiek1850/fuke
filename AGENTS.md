# AGENTS.md

## Cursor Cloud specific instructions

### Product overview

热榜聚合 (Hot List Aggregator) — a TopHub-style app with a React + Vite frontend and an Express backend. The backend currently serves **mock hot-list data** (crawlers under `backend/crawlers/` exist but are not wired into `server.js`).

### Services (run both for full E2E)

| Service | Directory | Command | URL |
|---------|-----------|---------|-----|
| Backend API | `backend/` | `npm run dev` | http://localhost:3001 |
| Frontend | `frontend/` | `npm run dev` | http://localhost:5173 |

Start the **backend first**, then the frontend. The frontend hardcodes `http://localhost:3001/api` in `frontend/src/App.jsx` (no Vite proxy).

### Lint / test

- **Lint:** `cd frontend && npm run lint` (ESLint). Backend has no lint script.
- **Tests:** None configured in this repo.

### Gotchas

- Two separate `npm install` runs are required (`backend/` and `frontend/`); there is no root `package.json`.
- No `.env` or secrets are needed for mock-data mode.
- Frontend lint may report pre-existing `react-hooks/immutability` issues in `App.jsx` (functions used in `useEffect` before declaration).
