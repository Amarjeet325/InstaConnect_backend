# InstaConnect Backend

A production-ready RESTful social networking backend built with Node.js, Express 5, MongoDB (Mongoose), Redis, JWT authentication, Joi validation, Pino structured logging, Multer, and Cloudinary.

---

## Architecture Overview

```mermaid
flowchart LR
  Client["Client (Web / Mobile)"] --> Express["Express 5 App\n(Helmet, CORS, Rate Limit, Sanitize, CSRF)"]
  Express --> Routes["Routes (/v1/*, /health, /ready, /api-docs)"]
  Routes --> Controllers["Controllers (Thin HTTP Layer)"]
  Controllers --> Services["Services (Business Logic)"]
  Services --> MongoDB[("MongoDB\n(Users, Posts, Comments, RefreshTokens)")]
  Services --> Redis[("Redis\n(Cache & Rate Limit Store)")]
  Services --> Cloudinary["Cloudinary\n(Media Storage)"]
```

---

## Features

- **Authentication & Token Lifecycle**: Signup, login, short-lived JWT access tokens (`15m`), HttpOnly `SameSite` refresh tokens (`7d`) with rotation and reuse detection, logout revocation, password change, and expiring password reset tokens.
- **Security Hardening**: Helmet security headers, configurable CORS allowlist, Redis/memory rate limiting, Express 5-safe NoSQL injection sanitization, double-submit CSRF protection for cookie-authenticated mutations, and `select: false` on sensitive fields.
- **User Management**: Public profile with aggregated stats (`postsCount`, `followersCount`, `followingCount`), profile updates, case-insensitive user search, atomic follow/unfollow, and paginated followers/following lists.
- **Posts & Personalized Feed**: Post CRUD with ownership enforcement, cascade comment deletion, atomic like toggling, and cursor-based personalized feed (`latest` & `popular` sorting).
- **Comments**: Paginated comments per post, ownership-protected update/delete, atomic like toggling, and consistent `commentsCount` updates.
- **Media Uploads**: Authenticated image/video uploads (`10 MB` limit, strict MIME allowlist), guaranteed temporary file cleanup, and Cloudinary asset deletion.
- **Observability**: Pino structured JSON logging with sensitive-field redaction, `X-Request-Id` correlation headers, `/health` liveness & `/ready` readiness probes, and graceful shutdown.
- **API Documentation**: Interactive OpenAPI 3.0 Swagger UI at `/api-docs` (non-production) and updated Postman collection + environment.

---

## Tech Stack

- **Runtime & Framework**: Node.js, Express 5 (`express`)
- **Database**: MongoDB, Mongoose (`mongoose`)
- **Caching & Rate Limiting**: Redis (`ioredis`), `express-rate-limit`, `rate-limit-redis`
- **Auth & Security**: `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `cookie-parser`, `joi`
- **Media**: `multer`, `cloudinary`
- **Logging & Docs**: `pino`, `pino-http`, `swagger-jsdoc`, `swagger-ui-express`
- **Testing & Quality**: `jest`, `supertest`, `mongodb-memory-server`, `eslint`, `prettier`

---

## Folder Structure

```text
InstaConnect_backend/
├── .github/workflows/ci.yml   # GitHub Actions lint & test pipeline
├── src/
│   ├── config/                # Env validation, DB, Redis, Cloudinary, Logger, Swagger
│   ├── controllers/           # Thin HTTP request/response handlers
│   ├── middleware/            # Auth, CSRF, rate limiter, sanitize, validate, multer, errorHandler
│   ├── models/                # Mongoose schemas & indexes (User, Post, Comment, RefreshToken)
│   ├── routes/                # Express routers (/v1/auth, /v1/user, /v1/post, /v1/comment, /v1/upload, health)
│   ├── services/              # Core business logic & cache service
│   ├── utils/                 # AppError, apiResponse, asyncHandler, pagination, transaction
│   ├── validators/            # Joi schemas for body, params, and query
│   └── app.js                 # Express app assembly
├── tests/                     # Jest + Supertest integration tests
├── .env.example               # Safe environment variable template
├── Dockerfile                 # Multi-stage non-root production image
├── docker-compose.yml         # Backend + MongoDB + Redis stack
├── postman_collection.json    # Updated Postman collection
├── postman_environment.json   # Postman environment template
└── server.js                  # Server bootstrap & graceful shutdown
```

---

## Local Installation

### Prerequisites
- Node.js 20+ (tested on Node 24)
- MongoDB 7+ (local or Atlas)
- Redis 7+ (optional; app degrades gracefully if unavailable)
- Cloudinary account (for media uploads)

### Setup
```bash
git clone https://github.com/Amarjeet325/InstaConnect_backend.git
cd InstaConnect_backend
npm install
cp .env.example .env
```

Fill in `.env` with your local/development values, then start the server:
```bash
# Development
npm run dev

# Production
npm start
```

---

## Environment Variables

See [`.env.example`](.env.example):

| Variable | Description | Default |
| :--- | :--- | :--- |
| `NODE_ENV` | `development`, `test`, or `production` | `development` |
| `PORT` | HTTP server port | `3000` |
| `MONGO_URI` | MongoDB connection string | Required |
| `JWT_ACCESS_SECRET` | Secret for signing short-lived access tokens | Required |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | Required |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `7d` |
| `COOKIE_NAME` | Refresh token cookie name | `refreshToken` |
| `COOKIE_SAMESITE` | Cookie `SameSite` policy (`lax`, `strict`, `none`) | `lax` |
| `CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Optional |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Optional |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Optional |
| `REDIS_URL` | Redis connection URL | Optional |
| `LOG_LEVEL` | Pino log level | `info` |

---

## Docker Setup

Run the full stack (Backend + MongoDB + Redis):
```bash
docker-compose up --build
```
The API will be available at `http://localhost:3000`, with `/health` and `/ready` endpoints active.

---

## API Documentation

- **Swagger UI**: `http://localhost:3000/api-docs` (available when `NODE_ENV !== 'production'`)
- **OpenAPI JSON**: `http://localhost:3000/api-docs.json`
- **Postman**: Import `postman_collection.json` and `postman_environment.json`.

### Endpoints Summary

- **Health**: `GET /health`, `GET /ready`
- **Auth (`/v1/auth`)**: `POST /signup`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me`, `PATCH /password`, `POST /forgot-password`, `POST /reset-password/:token`
- **Users (`/v1/user`)**: `GET /search`, `PATCH /me`, `GET /:id`, `POST /:id/follow`, `POST /:id/unfollow`, `GET /:id/followers`, `GET /:id/following`
- **Posts (`/v1/post`)**: `GET /feed`, `GET /user/:userId`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`, `POST /:id/like`
- **Comments (`/v1/comment`)**: `GET /:postId`, `POST /:postId`, `PUT /:id`, `DELETE /:id`, `POST /like/:id`
- **Uploads (`/v1/upload`)**: `POST /`, `DELETE /:publicId`

---

## Authentication & CSRF Architecture

1. `signup` and `login` return a short-lived **Access Token** (`Authorization: Bearer <token>`) in JSON and set an **HttpOnly Refresh Token cookie** (`refreshToken`) plus a readable `csrfToken` cookie.
2. Refresh tokens are stored as **SHA-256 hashes** in MongoDB (`RefreshToken` collection with TTL index).
3. `POST /v1/auth/refresh` rotates the refresh token. If a previously revoked token is reused, the entire user token family is revoked immediately.
4. Cookie-authenticated state-changing requests require a matching `X-CSRF-Token` header and trusted `Origin` (when present).

---

## Redis Caching Strategy

- **Cached**: Public user profile stats (`user:profile:{id}`, 60s TTL), single post details (`post:{id}`, 60s TTL), and the first page of a user's `latest` feed (`feed:{userId}:latest:{limit}`, 30s TTL).
- **Never Cached**: Passwords, emails, tokens, or private auth responses.
- **Invalidation**: Mutations (post create/update/delete/like, comment create/delete, follow/unfollow, profile update) invalidate relevant keys.
- **Graceful Degradation**: If Redis is unreachable or unconfigured, cache operations no-op and rate limiting falls back to in-memory storage.

---

## Testing & Linting

```bash
# Run ESLint
npm run lint

# Check formatting
npm run format:check

# Run Jest + Supertest suite with coverage
npm test -- --coverage
```

Tests run against an isolated in-memory MongoDB (`mongodb-memory-server`) with mocked Cloudinary.

---

## Deployment Guide (Render)

1. Create a new **Web Service** on Render pointing to the repository.
2. Set **Build Command**: `npm ci` and **Start Command**: `npm start`.
3. Provision managed **MongoDB Atlas** and **Render Redis** (optional).
4. Configure all environment variables from `.env.example` (`NODE_ENV=production`, strong `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`, `CORS_ORIGINS`, `COOKIE_SAMESITE=none` if frontend is on a different domain with HTTPS).
5. Set **Health Check Path** to `/health`.

---

## Security Considerations & Limitations

- **Password Reset Delivery**: `POST /v1/auth/forgot-password` generates and hashes a 15-minute reset token. Email delivery (SMTP/SendGrid) is not yet wired; in non-production environments the token is returned in the response for testing.
- **Credential Rotation**: Earlier Git commits contained `.env`; rotate `MONGO_URI`, `JWT_SECRET`, and Cloudinary credentials before deploying.
- **Multi-node WebSockets / Real-time**: Not included in this REST API release.
