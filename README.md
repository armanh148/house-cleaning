# Vera Home Cleaning

Project is split into:

- `frontend/` - Vite frontend (HTML/CSS/JS, assets, build output in `frontend/dist`)
- `backend/` - Node HTTP API + static server (`backend/server.js`, `backend/data/db.json`)

## Run

From project root:

```bash
npm run dev          # frontend (Vite)
npm run start        # backend server (serves frontend/dist and /api)
npm run build        # build frontend
```

Notes:
- Backend serves the built frontend from `../frontend/dist`.
- API data is stored in `backend/data/db.json`.
