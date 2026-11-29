# Architecture

SHALLOM SHOPS has a React 19/Vite frontend in `frontend/src`, an Express/Mongoose JSON API in `backend/src`, and MongoDB persistence. Vite proxies `/api` to Express during development. In deployment, Vercel serves the frontend, Render hosts the API, and MongoDB Atlas provides the replica-set database. React Router guards improve navigation UX; all authorization is repeated on the backend.

See `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, and `PRODUCTION-READINESS.md`. Socket.IO is not configured; the frontend provider explicitly reports realtime as unavailable. External payment, media, email and maps services remain gated until integrated.