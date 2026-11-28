# Ajaia Docs Frontend

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_URL` to the backend URL ending in `/api`.
3. Start the app with `npm run dev`.

Vite reads `.env` when it starts. Restart the dev server after changing it. The `.env` file is private and ignored by Git.

## Folder guide

- `src/app/`: Redux store setup
- `src/features/`: auth and document state
- `src/components/`: reusable interface pieces
- `src/pages/`: login, register, dashboard, editor, and not found pages
- `src/services/`: backend requests and file import
- `src/assets/`: images and other local assets
- `public/`: static files served as-is
- `src/App.jsx`: page routes
- `src/main.jsx`: app providers and startup
- `src/index.css`: global styles
