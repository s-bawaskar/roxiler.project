# Store Rating Platform

Roxiler Systems FullStack Intern Challenge: Express + TypeScript + Prisma + PostgreSQL backend, React + Vite + TypeScript frontend.

## Prerequisites
- Node 20+
- PostgreSQL 14+ running locally (create an empty database named `store_ratings`)

## Setup

```bash
# 1. Backend
cd server
cp .env.example .env        # edit DATABASE_URL / JWT_SECRET
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev                 # http://localhost:4000

# 2. Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## Seeded accounts (password for all: `Password@123`)
| Role | Email |
|---|---|
| System Administrator | admin@example.com |
| Store Owner | owner1@example.com, owner2@example.com |
| Normal User | user1@example.com, user2@example.com, user3@example.com |

## API (`/api`)
| Method & path | Access |
|---|---|
| `POST /auth/signup`, `POST /auth/login` | public |
| `GET /auth/me`, `PUT /auth/password` | any logged-in user |
| `GET /admin/stats`, `GET/POST /admin/users`, `GET /admin/users/:id`, `GET/POST /admin/stores`, `GET /admin/owners/available` | ADMIN |
| `GET /stores?name&address&sort&order`, `PUT /stores/:id/rating` | USER |
| `GET /owner/dashboard` | OWNER |

List endpoints accept `sort` and `order=asc|desc` (whitelisted keys) plus per-column filters.

## Design notes
- One `users` table with a `role` enum; `stores.owner_id` is unique, so one owner has at most one store.
- `ratings` has a unique `(user_id, store_id)` constraint, and rating submit/modify is a single upsert. Average ratings are computed with `AVG()`, never stored.
- Validation rules (name 20-60, address max 400, password 8-16 with uppercase + special, email) are enforced with zod on both client and server.
- Public signup always creates a `USER`; roles can only be chosen by an admin.
