# TaskFlow – REST API

Backend API documentation for the Task Management System.

- Built RESTful APIs using Express.js, TypeORM, and PostgreSQL.
- Implemented JWT-based authentication and bcrypt password hashing.
- Developed secure user registration and login functionality.
- Implemented user-specific task management (Create, Read, Update, Delete).
- Ensured users can only access and manage their own tasks.
- Added task filtering, sorting, searching, and statistics endpoints.

## Table of Contents

1. [Overview](#1-overview)
2. [Authentication](#2-authentication)
3. [Conventions](#3-conventions)
4. [Data Models](#4-data-models)
5. [Health](#5-health)
6. [Auth Endpoints](#6-auth-endpoints)
7. [Task Endpoints](#7-task-endpoints)
8. [Configuration](#8-configuration)
9. [Notes and Limitations](#9-notes-and-limitations)

## 1. Overview

| Item | Value |
| --- | --- |
| Base URL (local) | `http://localhost:5000/api` |
| Port | `PORT` env variable, default `5000` |
| Format | JSON requests and responses (`Content-Type: application/json`) |
| Authentication | JWT Bearer token, valid for 7 days |
| CORS | Only the origin in `CLIENT_ORIGIN` (default `http://localhost:5173`) |
| Database | PostgreSQL (tables created by TypeORM `synchronize` unless `DB_SYNC=false`) |

### Endpoint summary

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/auth/me` | Yes | Get the current user |
| GET | `/api/tasks` | Yes | List tasks (search, filter, sort) |
| GET | `/api/tasks/stats` | Yes | Task counts for the dashboard |
| POST | `/api/tasks` | Yes | Create a task |
| GET | `/api/tasks/:id` | Yes | Get one task |
| PUT | `/api/tasks/:id` | Yes | Update a task |
| DELETE | `/api/tasks/:id` | Yes | Delete a task |

## 2. Authentication

Register or log in to receive a token. Send it on every protected request:

```
Authorization: Bearer <token>
```

The token payload is `{ id: <userId> }`, signed with `JWT_SECRET` and expiring after 7 days. All `/api/tasks*` routes and `/api/auth/me` are protected. A missing, malformed, invalid or expired token returns:

```json
// 401 Unauthorized
{ "message": "Your session has expired. Log in again." }
```

## 3. Conventions

### Error format

All errors contain a `message`. Validation errors (400) and duplicate email (409) also contain an `errors` object keyed by field name.

```json
// 400 Bad Request
{
  "message": "Fix the highlighted fields",
  "errors": { "title": "Title is required", "priority": "Choose a priority" }
}
```

### Status codes

| Code | Meaning |
| --- | --- |
| 200 | Success |
| 201 | Resource created |
| 400 | Validation failed or invalid task id |
| 401 | Missing/invalid/expired token, or wrong login credentials |
| 404 | Resource not found, or unknown `/api/...` endpoint (`{ "message": "Endpoint not found" }`) |
| 409 | Email already registered |
| 500 | Unexpected server error. In production the message is `Something went wrong on our side`; otherwise it includes the error text |

### Enumerations

| Field | Allowed values |
| --- | --- |
| `status` | `pending`, `in_progress`, `completed` |
| `priority` | `low`, `medium`, `high` |

## 4. Data Models

### User object (returned by the API)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | number | |
| `fullName` | string | Max 100 characters in the database |
| `email` | string | Stored lowercase, unique, max 255 characters |
| `createdAt` | string | ISO 8601 timestamp |

The password hash is never returned.

### Task object (returned by the API)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | number | |
| `title` | string | Required, max 150 characters |
| `description` | string | Defaults to empty string |
| `priority` | string | `low`, `medium` or `high` |
| `status` | string | `pending`, `in_progress` or `completed` |
| `dueDate` | string or null | `YYYY-MM-DD`, or `null` when not set |
| `createdAt` | string | ISO 8601 timestamp |
| `updatedAt` | string | ISO 8601 timestamp |

`userId` is never exposed to the client.

### Database tables

**users**: `id` (serial PK), `full_name` varchar(100), `email` varchar(255) unique, `password_hash` text (excluded from queries by default), `created_at` timestamptz.

**tasks**: `id` (serial PK), `user_id` (FK to users, ON DELETE CASCADE), `title` varchar(150), `description` text, `priority` varchar(10) default `medium`, `status` varchar(12) default `pending`, `due_date` date nullable, `created_at` and `updated_at` timestamptz. Check constraints enforce the allowed priority and status values, and an index exists on `(user_id, status)`.

## 5. Health

### `GET /api/health`

No authentication. Returns `200`:

```json
{ "ok": true }
```

## 6. Auth Endpoints

### `POST /api/auth/register`

Creates a user and returns a token, so the client is logged in immediately.

**Request body**

| Field | Type | Rules |
| --- | --- | --- |
| `fullName` | string | Required, not blank (trimmed) |
| `email` | string | Must look like a valid email; trimmed and lowercased before saving |
| `password` | string | At least 8 characters |
| `confirmPassword` | string | Must equal `password` |

```json
{
  "fullName": "Md. Ridwan Bin Ahsan",
  "email": "ahsanrid@gmail.com",
  "password": "yourpassword",
  "confirmPassword": "yourpassword"
}
```

**201 Created**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "fullName": "Md. Ridwan Bin Ahsan",
    "email": "ahsanrid@gmail.com",
    "createdAt": "2026-12-07T08:30:00.000Z"
  }
}
```

**400 Bad Request** (one entry per failing field)

```json
{
  "message": "Fix the highlighted fields",
  "errors": {
    "fullName": "Full name is required",
    "email": "Enter a valid email address",
    "password": "Use at least 8 characters",
    "confirmPassword": "Passwords do not match"
  }
}
```

**409 Conflict**

```json
{ "message": "This email is already registered", "errors": { "email": "Already registered" } }
```

### `POST /api/auth/login`

**Request body**

```json
{ "email": "ahsanrid@gmail.com", "password": "yourpassword" }
```

The email is trimmed and lowercased before lookup.

- **200 OK**: same shape as register (`{ token, user }`).
- **400 Bad Request**: `{ "message": "Enter your email and password" }` when either field is missing.
- **401 Unauthorized**: `{ "message": "Email or password is incorrect" }`. The same message is used for an unknown email and a wrong password.

### `GET /api/auth/me`

Requires a token. Returns the logged-in user.

**200 OK**

```json
{ "user": { "id": 1, "fullName": "Md. Ridwan Bin Ahsan", "email": "ahsanrid@gmail.com", "createdAt": "2026-12-07T08:30:00.000Z" } }
```

**404**: `{ "message": "User not found" }` if the account no longer exists.

## 7. Task Endpoints

All task endpoints require a token and operate only on the caller's own tasks. Requesting another user's task returns 404, the same as a task that does not exist.

### Task input fields (POST and PUT)

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `title` | string | Yes | Not blank after trimming, max 150 characters |
| `description` | string | No | Trimmed; defaults to `""` |
| `priority` | string | Yes | `low`, `medium` or `high` |
| `status` | string | Yes | `pending`, `in_progress` or `completed` |
| `dueDate` | string | No | Must be a parseable date; use `YYYY-MM-DD`. Empty or missing is stored as `null` |

Validation failures return 400 with `{ message: "Fix the highlighted fields", errors: { <field>: <text> } }`. Possible error texts: `Title is required`, `Keep the title under 150 characters`, `Choose a priority`, `Choose a status`, `Enter a valid date`.

### `GET /api/tasks`

Lists the caller's tasks. All query parameters are optional and can be combined. Results are not paginated.

| Parameter | Values | Behavior |
| --- | --- | --- |
| `q` | any text | Case-insensitive partial match on the title |
| `status` | `pending`, `in_progress`, `completed` | Exact filter; an invalid value is ignored |
| `priority` | `low`, `medium`, `high` | Exact filter; an invalid value is ignored |
| `due` | `overdue` | Due date before today and status not completed |
| | `today` | Due date is today |
| | `week` | Due date from today through the next 7 days |
| `sort` | `newest` (default) | Created date, newest first |
| | `oldest` | Created date, oldest first |
| | `due` | Due date ascending, tasks with no due date last, then newest |
| | `priority` | High, then medium, then low; then newest |

An unrecognised `due` or `sort` value is ignored (the default sort is used).

**200 OK**

```json
{
  "tasks": [
    {
      "id": 12,
      "title": "Write API docs",
      "description": "Cover auth and tasks",
      "priority": "high",
      "status": "in_progress",
      "dueDate": "2026-12-10",
      "createdAt": "2026-12-07T08:35:00.000Z",
      "updatedAt": "2026-12-07T09:10:00.000Z"
    }
  ]
}
```

**Example**

```bash
curl "http://localhost:5000/api/tasks?status=pending&priority=high&sort=due" \
  -H "Authorization: Bearer $TOKEN"
```

### `GET /api/tasks/stats`

Returns counts across all of the caller's tasks, used by the dashboard. `overdue` counts tasks past their due date that are not completed.

**200 OK**

```json
{ "total": 14, "pending": 5, "inProgress": 4, "completed": 5, "overdue": 2 }
```

### `POST /api/tasks`

Creates a task owned by the caller.

```json
{
  "title": "Write API docs",
  "description": "Cover auth and tasks",
  "priority": "high",
  "status": "pending",
  "dueDate": "2026-12-10"
}
```

- **201 Created**: `{ "task": { ...task object } }`
- **400**: validation errors as described above.

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Write API docs","priority":"high","status":"pending","dueDate":"2026-12-10"}'
```

### `GET /api/tasks/:id`

- **200 OK**: `{ "task": { ...task object } }`
- **400**: `{ "message": "Invalid task id" }` if `:id` is not an integer.
- **404**: `{ "message": "Task not found" }`

### `PUT /api/tasks/:id`

Full update. Send all required fields (`title`, `priority`, `status`) every time, as partial updates are not supported. Omitting `description` resets it to an empty string, and omitting `dueDate` clears it.

- **200 OK**: `{ "task": { ...updated task object } }`
- **400**: invalid id or validation errors.
- **404**: `{ "message": "Task not found" }`

```bash
curl -X PUT http://localhost:5000/api/tasks/12 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Write API docs","priority":"high","status":"completed","dueDate":"2026-12-10"}'
```

### `DELETE /api/tasks/:id`

- **200 OK**: `{ "message": "Task deleted" }`
- **400**: invalid id.
- **404**: `{ "message": "Task not found" }`

## 8. Configuration

Create `server/.env` from `server/.env.example`. The server exits at startup if `DATABASE_URL` or `JWT_SECRET` is missing.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | | PostgreSQL connection string (Neon works). `channel_binding` is stripped automatically |
| `JWT_SECRET` | Yes | | Long random string used to sign tokens |
| `PORT` | No | `5000` | API port |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed CORS origin; set to your deployed frontend URL |
| `DB_SYNC` | No | `true` | Auto-create/update tables on startup. Set `false` in production once you use migrations |
| `DB_SSL` | No | `true` | Set `false` only for a local Postgres without SSL |
| `DB_LOG` | No | `off` | Set `true` to log SQL while debugging (logs can include bound parameters) |
| `NODE_ENV` | No | | `production` hides internal error details in 500 responses |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### npm scripts (in `server/`)

| Script | Command | Purpose |
| --- | --- | --- |
| `npm start` | `node src/server.js` | Run the API |
| `npm run dev` | `node --watch src/server.js` | Run with auto-restart |
| `npm run db:init` | `node src/initDb.js` | Create the tables and exit |

## 9. Notes and Limitations

- `fullName` (100 characters) and `email` (255 characters) lengths are enforced by the database but not validated by the API, so an over-long value would produce a 500 instead of a 400.
- Task ids larger than the database integer range pass the id check and may also produce a 500.
- There is no pagination on `GET /api/tasks`, no refresh-token flow (log in again after 7 days), and no rate limiting on login or register.
- Tokens are not revocable; logging out is handled by the client discarding the token.
