# Notes App — Full-Stack Project

A production-style notes-taking app where users register, log in, and manage personal notes with **pinning**, **color coding**, **tags**, and **full-text search/filter**.

Built with a **layered architecture (MVC + service layer + DTO)** on the backend and a **component-based React SPA** on the frontend.

---

## ✨ Features

- 🔐 **User auth** — register, login, JWT access + refresh tokens, logout, bcrypt, atomic token revocation via `tokenVersion`
- 📝 **CRUD notes** — create, read, update, delete (owner-scoped)
- 📌 **Pin notes** — important notes float to the top
- 🎨 **Color coding** — 10-color palette
- 🏷 **Tags** — free-form, normalized, indexed
- 🔍 **Search & filter** — case-insensitive title/content/tags, by color, by tag, by pinned state, with pagination and ReDoS-safe regex
- 🛡 **Production middleware** — `helmet` + CSP, `cors`, `compression`, `express-rate-limit` (with tighter auth limiter), request IDs, winston logger
- ✅ **Validation** — `express-validator` chains, with `customSanitizer` to block NoSQL injection
- 🧰 **Layered code** — `routes → controllers → services → models → DTO`
- 🧪 **Tests** — Jest + supertest (health, security, token validation)

---

## 🏛 Architecture

```
client (React + Vite)
   │
   │  HTTP (Axios + queue-aware auto-refresh on 401)
   ▼
server (Express)
   ├── middleware   (request-id, auth, rate limit, validation, error handler, logger)
   ├── routes       (auth, notes)            ← thin
   ├── controllers  (auth, notes)            ← thin
   ├── services     (auth, notes)            ← business logic
   ├── dtos         (auth, note)             ← serialization, payload whitelist
   ├── models       (User, Note, TokenBlacklist)
   ├── validators   (express-validator rules with sanitizers)
   └── config       (db with reconnect, logger)
   │
   ▼
MongoDB (mongoose) — text index + compound owner-pinned-updatedAt
```

### Key security properties
- JWT secrets are validated at boot: must be ≥32 chars and not look like the shipped placeholder. The server refuses to start otherwise.
- Algorithm allowlist `HS256` only — blocks `alg:none` and algorithm confusion.
- Atomic logout: bumping `tokenVersion` invalidates ALL existing tokens for that user; the access-token blacklist is defense-in-depth.
- Token blacklist is keyed by `jti` (short hash) with a TTL index, plus a tiny in-process cache to avoid hitting Mongo on every request.
- Tighter rate limit on `/auth/*` to deter brute force.
- Body sanitizer strips objects from `email`/`password`/etc. — NoSQL injection is blocked at the validator.
- Field whitelists on create/update prevent ownership transfer via crafted payloads.
- CSP via `helmet` plus a separate `X-Content-Type-Options: nosniff` and `frame-ancestors 'none'`.
- Request IDs are echoed back to the client and used in every log line.

### Request lifecycle
1. Request enters `app.js` (request-id, helmet, cors, parser, rate limit).
2. Routed to a controller (`routes/*.routes.js`).
3. Validator middleware runs (`customSanitizer` first, then rules).
4. `protect` middleware verifies JWT, checks blacklist cache, validates `tokenVersion`.
5. Controller calls a service.
6. Service validates input via DTO (`pickAllowed`) and queries the Mongoose model.
7. Service returns a **serialized** object (no `__v`, no Mongoose internals).
8. Controller wraps in standard envelope → response.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running locally (`mongodb://localhost:27017`) or a free Atlas URI

### 1. Backend
```bash
cd server
cp .env.example .env       # then edit JWT_SECRET / JWT_REFRESH_SECRET — must be ≥32 chars
# Generate strong secrets:
#   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npm install
npm run seed               # optional — creates demo user + 6 notes (refuses to run if NODE_ENV=production)
npm run dev                # http://localhost:5000
```

### 2. Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Open <http://localhost:5173>, log in with the demo account (created by seed):
- email: `demo@notes.app`
- password: `password123`

…or register your own.

### 3. Docker (production-style, single container)
```bash
# Generate strong secrets and export them
export JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
export JWT_REFRESH_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
docker compose up --build
```
Open <http://localhost:5000> — the Express server serves both the API and the built SPA.

---

## 📡 API Reference

Base URL: `/api/v1`

### Auth
| Method | Path              | Description                  | Auth |
|--------|-------------------|------------------------------|------|
| POST   | `/auth/register`  | Create account               | —    |
| POST   | `/auth/login`     | Login (returns tokens)       | —    |
| POST   | `/auth/refresh`   | Exchange refresh for tokens  | —    |
| POST   | `/auth/logout`    | Blacklist + bump tokenVersion| ✅   |
| GET    | `/auth/me`        | Get current user             | ✅   |

### Notes
| Method | Path                          | Description                            | Auth |
|--------|-------------------------------|----------------------------------------|------|
| GET    | `/notes`                      | List (`search`, `color`, `tag`, `isPinned`, `sort`, `page`, `limit`) | ✅ |
| GET    | `/notes/meta/tags`            | Distinct tags the user has used        | ✅ |
| GET    | `/notes/meta/colors`          | Allowed color palette                  | ✅ |
| GET    | `/notes/:id`                  | Get single note                        | ✅ |
| POST   | `/notes`                      | Create note                             | ✅ |
| PATCH  | `/notes/:id`                  | Update note (only allowed fields)       | ✅ |
| PATCH  | `/notes/:id/pin`              | Toggle pin                              | ✅ |
| DELETE | `/notes/:id`                  | Delete note                             | ✅ |

### Health
| Method | Path                | Description                              |
|--------|---------------------|------------------------------------------|
| GET    | `/health/live`      | Liveness — is the process up?            |
| GET    | `/health/ready`     | Readiness — is MongoDB reachable? (503 if not) |

### Standard response envelope
```json
{ "success": true, "message": "OK", "data": { ... } }
```

---

## 🗂 Folder Structure

```
PROJECT-04/
├── Dockerfile                    # multi-stage: builds client + runs server
├── docker-compose.yml            # local dev with MongoDB
├── server/
│   ├── src/
│   │   ├── server.js
│   │   ├── app.js
│   │   ├── config/        # db (with reconnect), logger
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express routers
│   │   ├── controllers/   # Thin HTTP handlers
│   │   ├── services/      # Business logic
│   │   ├── dtos/          # Field whitelists, serializers
│   │   ├── middleware/    # auth, validation, error handler
│   │   ├── validators/    # express-validator rules
│   │   └── utils/         # ApiError, asyncHandler, tokens, seed
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── client/
    ├── public/
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── api/           # axios + services, queue-aware refresh
    │   ├── context/       # AuthContext, NotesContext (with reset on user change)
    │   ├── hooks/         # useDebounce
    │   ├── components/    # common/, layout/, notes/*
    │   ├── pages/         # Login, Register, Dashboard
    │   ├── utils/         # colors, format
    │   └── styles/global.css
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🧠 Skills Demonstrated

- **Searching/filtering** with MongoDB: regex search across title/content/tags, range filters, pagination, indexed lookups, ReDoS-safe with character class escaping and `$maxTimeMS`
- **UI state management** with `useReducer` + Context API, debounced search, optimistic updates, `React.memo` on cards
- **Secure auth** — JWT access + refresh, bcrypt hashing, atomic token revocation via `tokenVersion`, short-lived blacklist, algorithm allowlist
- **Production patterns** — layered architecture, request IDs, DTOs, structured logger, rate limiting, request validation, health checks, CSP, error boundary

---

## 🔒 Security Notes

- Passwords are stored using **bcrypt** (12 rounds, 8-char minimum with letter+digit; enforced both by the `express-validator` chain and the User schema, so direct DB writes cannot bypass the policy).
- JWT access tokens are short-lived (15m); refresh tokens are rotated on every call with a 30s grace period for concurrent refreshes.
- Logout bumps `tokenVersion` and blacklists the current access token by `jti`. No way to use a "logged out" token afterwards.
- `helmet` adds standard security headers; `cors` is restricted to the configured origin(s).
- `express-rate-limit` throttles all `/api` routes; a separate, stricter limiter protects `/auth/*`.
- All user input is `customSanitizer`-stripped (objects → undefined) before validation, blocking NoSQL injection at the validator layer.
- Update payloads are run through a whitelist (`dtos/note.dto.js`) before reaching the model — client cannot inject `owner` or other restricted fields.

---

## 🧪 Tests

```bash
cd server
npm test
```

Covers:
- Health endpoints + request ID header
- NoSQL injection probe rejection on `/auth/login`
- Refresh token validation
- JWT secret fail-fast at module load (missing, too short, placeholder, default dev secret)

---

## 📜 Scripts

### Server
| Command | What it does |
|---------|--------------|
| `npm run dev` | Start with `nodemon` |
| `npm start`   | Production start |
| `npm run seed`| Seed demo user + notes (refuses in `NODE_ENV=production`) |
| `npm test`    | Run Jest tests |

### Client
| Command | What it does |
|---------|--------------|
| `npm run dev`     | Vite dev server (5173) — proxies `/api` to `:5000` |
| `npm run build`   | Production build into `dist/` |
| `npm run preview` | Preview built bundle |

---

## Production deployment checklist

- [ ] `JWT_SECRET` and `JWT_REFRESH_SECRET` are strong, unique, ≥32 chars (generate with `openssl rand -hex 32`)
- [ ] `NODE_ENV=production`
- [ ] `CLIENT_ORIGIN` is set to your actual frontend origin
- [ ] `MONGO_URI` points to a managed cluster with auth
- [ ] Reverse proxy / load balancer forwards `/api/*` to the Express container and rewrites health checks
- [ ] `docker compose up -d` (or your CI/CD pipeline) — the container's healthcheck pings `/health/live` every 30s
- [ ] Monitor `/health/ready` for 503s — indicates DB connectivity issues

---

## License
MIT