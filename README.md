<div align="center">

<img src="https://img.shields.io/badge/Notes%20Web-Full%20Stack%20App-6C63FF?style=for-the-badge&logo=notebook&logoColor=white" alt="Notes Web" />

<h1>📓 NOTES-WEB</h1>

<p><strong>A production-grade, full-stack notes application built with React + Node.js + MongoDB</strong></p>

<p>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-4-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-7-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white" />
</p>

<p>
  <img src="https://img.shields.io/github/last-commit/BYTEZEN-11/NOTES-WEB?style=flat-square&color=6C63FF" />
  <img src="https://img.shields.io/github/languages/top/BYTEZEN-11/NOTES-WEB?style=flat-square&color=61DAFB" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" />
</p>

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Project Structure](#-project-structure)
- [Security](#-security)
- [Testing](#-testing)
- [Scripts](#-scripts)
- [Deployment](#-deployment)
- [License](#-license)

---

## 🌟 Overview

**NOTES-WEB** is a full-stack notes-taking web application built with a **production-ready architecture**. Users can securely register, log in, and manage personal notes — complete with pinning, color coding, tagging, and full-text search. Every layer from database to UI has been built with scalability, security, and maintainability in mind.

The project demonstrates real-world software engineering practices including JWT authentication with token rotation, layered MVC architecture, comprehensive middleware pipeline, Docker containerization, and CI/CD via GitHub Actions.

---

## ✨ Features

<table>
  <tr>
    <td>

**🔐 Authentication**
- Register / Login / Logout
- JWT Access + Refresh Tokens
- bcrypt password hashing
- Atomic token revocation via `tokenVersion`
- Token blacklist with TTL + in-process cache

</td>
    <td>

**📝 Notes Management**
- Create, Read, Update, Delete notes
- Pin important notes to the top
- 10-color palette for color coding
- Free-form tags (normalized, indexed)
- Soft-delete Trash bin

</td>
  </tr>
  <tr>
    <td>

**🔍 Search & Filter**
- Full-text search across title, content, tags
- Filter by color, tag, and pinned state
- Pagination with configurable page size
- ReDoS-safe regex with character class escaping

</td>
    <td>

**⚡ Advanced Features**
- Version history for notes
- Note sharing (public links)
- File attachments
- Reminder notifications
- Real-time updates via SSE
- Dark/Light theme toggle
- Keyboard shortcuts
- End-to-End Encryption (E2EE)
- Export / Import notes
- Note templates
- OAuth ready (stub)
- 2FA ready (stub)
- Webhooks support
- PWA / offline support

</td>
  </tr>
</table>

---

## 🏛 Architecture

```
┌─────────────────────────────────────────┐
│          Client (React + Vite)          │
│  Context API │ Axios │ SSE │ PWA       │
└─────────────────────┬───────────────────┘
                       │  HTTP / REST
                       ▼
┌─────────────────────────────────────────┐
│           Server (Express.js)           │
│                                         │
│  ┌─────────┐  ┌───────────┐            │
│  │ Helmet  │  │ Rate Limit│            │
│  │  CORS   │  │ Request ID│ Middleware  │
│  │ Winston │  │   Auth    │            │
│  └────┬────┘  └─────┬─────┘            │
│       │             │                   │
│  ┌────▼─────────────▼──────────────┐   │
│  │         Routes → Controllers    │   │
│  │         Controllers → Services  │   │
│  │         Services → DTOs+Models  │   │
│  └──────────────────┬──────────────┘   │
└─────────────────────┼───────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────┐
│     MongoDB (Mongoose ODM)              │
│  Text Index + Compound Indexes          │
│  TTL Index (Token Blacklist)            │
└─────────────────────────────────────────┘
```

### Request Lifecycle

```
1. Request enters → request-id, helmet, cors, body-parser, rate-limit
2. Router dispatches → auth.routes / note.routes
3. Validators run   → customSanitizer blocks NoSQL injection, rules validate
4. protect()        → verifies JWT, checks blacklist, validates tokenVersion
5. Controller calls → Service layer
6. Service          → DTO whitelist → Mongoose query
7. Service returns  → serialized object (no __v, no internals)
8. Controller sends → standard JSON envelope
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, Axios, Context API |
| **Backend** | Node.js 22, Express 4, Mongoose |
| **Database** | MongoDB 7 |
| **Auth** | JWT (jsonwebtoken), bcryptjs |
| **Validation** | express-validator |
| **Logging** | Winston |
| **Security** | Helmet, CORS, express-rate-limit |
| **Testing** | Jest, Supertest |
| **Containerization** | Docker, Docker Compose |
| **CI/CD** | GitHub Actions |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 22
- **MongoDB** running locally or a free [MongoDB Atlas](https://cloud.mongodb.com) URI
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/BYTEZEN-11/NOTES-WEB.git
cd NOTES-WEB
```

### 2. Setup Backend

```bash
cd server
cp .env.example .env
```

Edit `.env` and set strong secrets (minimum 32 characters):

```env
MONGO_URI=mongodb://localhost:27017/notes_app
JWT_SECRET=your-super-strong-secret-here-minimum-32-chars
JWT_REFRESH_SECRET=another-super-strong-secret-minimum-32-chars
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

> 💡 Generate strong secrets: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

```bash
npm install
npm run seed       # Optional: seeds a demo user + sample notes
npm run dev        # Starts at http://localhost:5000
```

### 3. Setup Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev        # Starts at http://localhost:5173
```

### 4. Open the App

Visit **http://localhost:5173**

**Demo credentials** (after running seed):
| Field | Value |
|-------|-------|
| Email | `demo@notes.app` |
| Password | `password123` |

---

### 🐳 Docker Setup (Recommended)

Run the entire stack with a single command:

```bash
# Generate secure secrets
export JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
export JWT_REFRESH_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

# Start all services
docker compose up --build
```

Open **http://localhost:5000** — Express serves both the API and the built React SPA.

---

## 📡 API Reference

**Base URL:** `http://localhost:5000/api/v1`

**Standard Response Envelope:**
```json
{
  "success": true,
  "message": "OK",
  "data": { }
}
```

### 🔐 Auth Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| `POST` | `/auth/register` | Create new account | — |
| `POST` | `/auth/login` | Login and receive tokens | — |
| `POST` | `/auth/refresh` | Exchange refresh for new tokens | — |
| `POST` | `/auth/logout` | Blacklist token + bump tokenVersion | ✅ |
| `GET` | `/auth/me` | Get current authenticated user | ✅ |

### 📝 Notes Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| `GET` | `/notes` | List notes with filters & pagination | ✅ |
| `GET` | `/notes/meta/tags` | Get all tags used by the user | ✅ |
| `GET` | `/notes/meta/colors` | Get available color palette | ✅ |
| `GET` | `/notes/:id` | Get a single note | ✅ |
| `POST` | `/notes` | Create a new note | ✅ |
| `PATCH` | `/notes/:id` | Update a note | ✅ |
| `PATCH` | `/notes/:id/pin` | Toggle pin state | ✅ |
| `DELETE` | `/notes/:id` | Delete a note | ✅ |

### 🏥 Health Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health/live` | Liveness — process is up |
| `GET` | `/health/ready` | Readiness — MongoDB reachable (503 if not) |

#### Query Parameters for `GET /notes`

| Param | Type | Description |
|-------|------|-------------|
| `search` | `string` | Full-text search across title, content, tags |
| `color` | `string` | Filter by color name |
| `tag` | `string` | Filter by tag |
| `isPinned` | `boolean` | Filter by pin state |
| `sort` | `string` | Sort field (default: `updatedAt`) |
| `page` | `number` | Page number (default: `1`) |
| `limit` | `number` | Items per page (default: `20`, max: `100`) |

---

## 🗂 Project Structure

```
NOTES-WEB/
├── 📄 Dockerfile                     # Multi-stage: builds client + runs server
├── 📄 docker-compose.yml             # Local orchestration with MongoDB
├── 📄 .github/
│   └── workflows/
│       ├── ci.yml                    # CI: lint + test + build
│       └── docker.yml                # Docker: build + push to GHCR
├── 📄 scripts/
│   └── security-check.js             # Scans repo for accidental secret leaks
│
├── 📁 server/
│   ├── src/
│   │   ├── server.js                 # HTTP server boot
│   │   ├── app.js                    # Express app assembly
│   │   ├── config/
│   │   │   ├── db.js                 # MongoDB connection with reconnect
│   │   │   └── logger.js             # Winston structured logger
│   │   ├── models/                   # Mongoose schemas
│   │   │   ├── User.model.js
│   │   │   ├── Note.model.js
│   │   │   └── TokenBlacklist.model.js
│   │   ├── routes/                   # Express routers (thin)
│   │   ├── controllers/              # HTTP handlers (thin)
│   │   ├── services/                 # Business logic layer
│   │   ├── dtos/                     # Field whitelists + serializers
│   │   ├── middleware/               # auth, rate-limit, error-handler
│   │   ├── validators/               # express-validator rule chains
│   │   ├── shared/                   # Feature flags, mailer, SSE hub, etc.
│   │   ├── features/                 # Pluggable feature modules
│   │   │   ├── advanced-filters/
│   │   │   ├── attachments/
│   │   │   ├── audit-profile/
│   │   │   ├── auth-extended/        # OAuth, 2FA, email-verify
│   │   │   ├── export-import/
│   │   │   ├── folders/
│   │   │   ├── realtime/             # SSE
│   │   │   ├── reminders/
│   │   │   ├── sharing/
│   │   │   ├── templates/
│   │   │   ├── trash/
│   │   │   ├── versions/
│   │   │   └── webhooks/
│   │   └── utils/                    # ApiError, asyncHandler, token, seed
│   ├── tests/                        # Jest + Supertest integration tests
│   ├── .env.example
│   └── package.json
│
└── 📁 client/
    ├── public/                        # Static assets, manifest, service worker
    ├── src/
    │   ├── main.jsx                   # React DOM entry point
    │   ├── App.jsx                    # Root component + routing
    │   ├── api/                       # Axios client + auto-refresh queue
    │   ├── context/                   # AuthContext, NotesContext
    │   ├── components/                # Layout, Notes components
    │   ├── pages/                     # Login, Register, Dashboard
    │   ├── features/                  # Feature-based modules
    │   │   ├── advanced-filters/
    │   │   ├── attachments/
    │   │   ├── audit-profile/
    │   │   ├── auth-extended/         # 2FA panel, email verify
    │   │   ├── e2ee/                  # End-to-End Encryption
    │   │   ├── export-import/
    │   │   ├── folders/
    │   │   ├── markdown/
    │   │   ├── pwa-i18n/
    │   │   ├── realtime/
    │   │   ├── reminders/
    │   │   ├── sharing/
    │   │   ├── templates/
    │   │   ├── theme-shortcuts/
    │   │   ├── trash/
    │   │   ├── versions/
    │   │   ├── virtualization/
    │   │   └── webhooks/
    │   ├── shared/                    # Reusable hooks, utilities
    │   └── styles/global.css          # Design system & global styles
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── package.json
```

---

## 🔒 Security

| Feature | Implementation |
|---------|---------------|
| **Password Hashing** | bcrypt with 12 rounds, 8-char minimum (letter + digit required) |
| **JWT Access Tokens** | Short-lived (15m), HS256 algorithm only — blocks `alg:none` |
| **JWT Refresh Tokens** | Rotated on every call, 30s grace period for concurrent refreshes |
| **Token Revocation** | `tokenVersion` bump invalidates ALL tokens; `jti` blacklist for access tokens |
| **NoSQL Injection** | `customSanitizer` strips object values from all string fields |
| **Payload Whitelisting** | DTOs prevent injection of `owner` or restricted fields |
| **Rate Limiting** | Global API limiter + stricter limiter on `/auth/*` routes |
| **Security Headers** | `helmet` (CSP, HSTS, X-Frame-Options, X-Content-Type-Options) |
| **Request IDs** | Every request tracked, echoed to client, used in all log lines |
| **Secret Validation** | Server refuses to boot if JWT secrets are < 32 chars or look like placeholders |

---

## 🧪 Testing

```bash
cd server
npm test
```

| Test Suite | Coverage |
|------------|---------|
| `health.test.js` | Health endpoints, request IDs, security headers |
| `notes.test.js` | Full CRUD notes, pagination, auth flows, NoSQL probe rejection |
| `token.util.test.js` | JWT secret validation — missing, too short, placeholder, strong |

**27 tests across 3 suites — all passing ✅**

---

## 📜 Scripts

### Backend (`/server`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with `nodemon` hot-reload |
| `npm start` | Production start |
| `npm run seed` | Seed demo user + notes (disabled in `production`) |
| `npm test` | Run Jest test suite |
| `npm run lint` | Run ESLint on source files |

### Frontend (`/client`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server at `:5173` (proxies `/api` → `:5000`) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint on source files |

### Root Workspace

| Command | Description |
|---------|-------------|
| `npm run dev:server` | Start backend dev server |
| `npm run dev:client` | Start frontend dev server |
| `node scripts/security-check.js` | Scan for accidentally committed secrets |

---

## 🚢 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Generate strong JWT secrets: `openssl rand -hex 32`
- [ ] Set `CLIENT_ORIGIN` to your actual frontend domain
- [ ] Set `MONGO_URI` to a managed cluster URI with authentication
- [ ] Configure a reverse proxy (Nginx/Caddy) in front of the container
- [ ] Enable HTTPS / SSL termination at the proxy layer
- [ ] Monitor `/health/ready` — returns `503` if MongoDB is unreachable
- [ ] Container health check pings `/health/live` every 30 seconds

### CI/CD Pipeline

| Workflow | Trigger | Steps |
|----------|---------|-------|
| **CI** | Push to `main` | Lint → Test → Build |
| **Docker** | Push to `main` / tags | Build → Push to GHCR |

---

## 👤 Author

<div align="center">

**BYTEZEN-11**

[![GitHub](https://img.shields.io/badge/GitHub-BYTEZEN--11-181717?style=flat-square&logo=github)](https://github.com/BYTEZEN-11)

</div>

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use, modify and distribute.

---

<div align="center">

⭐ **If you found this project helpful, please consider giving it a star!** ⭐

<img src="https://img.shields.io/badge/Made%20with-❤️-red?style=for-the-badge" />

</div>