# InstaConnect Frontend

Modern Next.js (App Router) + TypeScript + Tailwind CSS frontend wired to `InstaConnect_backend`.

## Tech Stack

- **Framework**: Next.js (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS, `lucide-react`, `sonner`
- **Data & Auth**: `@tanstack/react-query`, Axios (in-memory `accessToken`, `HttpOnly` refresh cookie rotation, `X-CSRF-Token` header)
- **Testing**: Vitest + React Testing Library

## Local Setup

1. Ensure `InstaConnect_backend` is running on `http://localhost:3000` with `http://localhost:3001` in `CORS_ORIGINS`.
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Install dependencies and start the dev server on port `3001`:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3001`.

## Scripts

- `npm run dev` — Start Next.js dev server on `http://localhost:3001`
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit & component tests
