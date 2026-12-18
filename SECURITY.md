# Security Policy

- Store `MONGODB_URI`, `JWT_SECRET`, and `GROQ_API_KEY` in `.env.local` (never commit `.env` or `.env.local`).
- All API routes validate payloads with Zod and scope note operations to the authenticated user's workspace.
