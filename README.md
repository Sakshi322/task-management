# TaskFlow — Task Management System

A full-stack Task Management System built for Track A (Full-Stack Engineer).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + TypeScript + Express |
| ORM | Prisma |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | JWT (Access + Refresh tokens) + bcrypt |
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Forms | React Hook Form + Zod |
| HTTP | Axios (with interceptor for token refresh) |

## Project Structure

```
task-management/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # DB schema (User, Task, RefreshToken)
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts # register, login, refresh, logout
│   │   │   └── task.controller.ts # CRUD + toggle + pagination
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts  # JWT verification
│   │   │   ├── error.middleware.ts # Global error handler
│   │   │   └── validate.middleware.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   └── task.routes.ts
│   │   ├── utils/
│   │   │   └── jwt.utils.ts
│   │   └── index.ts
│   └── package.json
└── frontend/
    └── src/
        ├── app/
        │   ├── login/page.tsx
        │   ├── register/page.tsx
        │   ├── dashboard/page.tsx  # Main task dashboard
        │   ├── globals.css
        │   └── layout.tsx
        ├── components/
        │   ├── TaskCard.tsx         # Task display with actions
        │   └── TaskModal.tsx        # Create/edit form modal
        └── lib/
            ├── api.ts               # Axios client + API methods
            ├── auth-context.tsx     # Auth state management
            └── hooks.ts             # useDebounce
```

## Getting Started

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your JWT secrets
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
# Server starts on http://localhost:3001
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
# App starts on http://localhost:3000
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout (invalidates refresh token) |

### Tasks (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | List tasks (pagination, filter, search) |
| POST | `/tasks` | Create task |
| GET | `/tasks/:id` | Get single task |
| PATCH | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| PATCH | `/tasks/:id/toggle` | Toggle PENDING ↔ COMPLETED |

### GET /tasks Query Parameters

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (max: 50, default: 10) |
| `status` | string | Filter: PENDING, IN_PROGRESS, COMPLETED |
| `priority` | string | Filter: LOW, MEDIUM, HIGH |
| `search` | string | Search by title |
| `sortBy` | string | Field to sort by (createdAt, title, dueDate) |
| `order` | string | asc or desc |

## Features

- **JWT Auth**: Short-lived access tokens (15m) + long-lived refresh tokens (7d) with rotation
- **Password security**: bcrypt with 12 salt rounds
- **Task CRUD**: Full create, read, update, delete
- **Toggle**: One-click complete/uncomplete
- **Pagination**: Server-side with metadata
- **Filtering**: By status and priority
- **Search**: Full-text search on title
- **Validation**: Express-validator (backend) + Zod (frontend)
- **Error handling**: Consistent HTTP status codes + error messages
- **Responsive UI**: Works on mobile and desktop
- **Toast notifications**: Success/error feedback
- **Overdue detection**: Visual indicator for past-due tasks

## Deployment Notes

For production, change `DATABASE_URL` in `.env` to a PostgreSQL connection string and update the Prisma provider from `sqlite` to `postgresql`.
