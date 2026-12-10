# 🔌 Taskflow — Backend API Documentation

## 📌 Description

REST API for the **Taskflow Task Management System**, built with **Node.js, Express, TypeORM, and PostgreSQL**.

It handles user accounts, JWT authentication, password reset by email, and user-specific task management with search, filters, sorting, pagination, and dashboard statistics.

---

## ✨ Highlights

- 🔐 **JWT Authentication** — Bearer tokens valid for 7 days.
- 🔑 **Password Security** — bcrypt hashing (12 rounds), password change, and email-based reset.
- 🛡️ **Brute-Force Protection** — 15-minute lock after 5 failed attempts.
- 🔒 **Data Isolation** — Users can only access their own tasks.
- 🔍 **Search & Filters** — By title, status, priority, and due date.
- ↕️ **Sorting** — Newest, oldest, due date, or priority.
- 📄 **Pagination** — Page-based results with totals.
- 📊 **Statistics** — Task counts for the dashboard.
- ✅ **Validation** — Field-level error messages for forms.

---

## 📚 Table of Contents

1. [Overview](#-overview)
2. [Authentication](#-authentication)
3. [Conventions](#-conventions)
4. [Data Models](#-data-models)
5. [Health Endpoint](#-health-endpoint)
6. [Auth Endpoints](#-auth-endpoints)
7. [Account Endpoints](#-account-endpoints)
8. [Password Reset Endpoints](#-password-reset-endpoints)
9. [Task Endpoints](#-task-endpoints)
10. [Rate Limiting](#-rate-limiting)
11. [Configuration](#-configuration)
12. [Notes & Limitations](#-notes--limitations)

---

## 🌐 Overview

| Item | Value |
|---|---|
| Base URL (local) | `http://localhost:5000/api` |
| Port | `PORT` env variable, default `5000` |
| Format | JSON requests and responses (`Content-Type: application/json`) |
| Authentication | JWT Bearer token, valid for 7 days |
| CORS | Only the origin in `CLIENT_ORIGIN` (default `http://localhost:5173`) |
| Database | PostgreSQL (tables created by TypeORM `synchronize` unless `DB_SYNC=false`) |

### Endpoint Summary

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | ❌ | Health check |
| POST | `/api/auth/register` | ❌ | Create an account |
| POST | `/api/auth/login` | ❌ | Log in |
| POST | `/api/auth/forgot-password` | ❌ | Email a password reset link |
| POST | `/api/auth/reset-password` | ❌ | Set a new password with the reset token |
| GET | `/api/auth/me` | ✅ | Get the current user |
| PUT | `/api/auth/me` | ✅ | Update name and email |
| PUT | `/api/auth/me/password` | ✅ | Change password |
| DELETE | `/api/auth/me` | ✅ | Delete the account and all its tasks |
| GET | `/api/tasks` | ✅ | List tasks (search, filter, sort, paginate) |
| GET | `/api/tasks/stats` | ✅ | Task counts for the dashboard |
| POST | `/api/tasks` | ✅ | Create a task |
| GET | `/api/tasks/:id` | ✅ | Get one task |
| PUT | `/api/tasks/:id` | ✅ | Update a task |
| DELETE | `/api/tasks/:id` | ✅ | Delete a task |

---

## 🔐 Authentication

Register or log in to receive a token, then send it on every protected request:

```
Authorization: Bearer <token>
```

- The token payload is `{ id: <userId> }`, signed with `JWT_SECRET`.
- Tokens expire after **7 days**. There is no refresh token, so the user logs in again.
- Logging out is handled by the client deleting the token.

A missing, malformed, invalid, or expired token returns:

```json
// 401 Unauthorized
{ "message": "Your session has expired. Log in again." }
```

---

## 📐 Conventions

### Error Format

Every error contains a `message`. Validation errors also contain an `errors` object keyed by field name, so the frontend can highlight each field.

```json
// 400 Bad Request
{
  "message": "Fix the highlighted fields",
  "errors": {
    "title": "Title is required",
    "priority": "Choose a priority"
  }
}
```

### Status Codes

| Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Resource created |
| `400` | Validation failed, invalid task id, wrong current password, or invalid reset link |
| `401` | Missing/invalid/expired token, or wrong login credentials |
| `404` | Resource not found, or unknown `/api/...` endpoint (`{ "message": "Endpoint not found" }`) |
| `409` | Email already registered |
| `429` | Too many failed attempts (see [Rate Limiting](#-rate-limiting)) |
| `500` | Unexpected server error |

For `500`, the message is `Something went wrong on our side` when `NODE_ENV=production`. Otherwise it is `Server error: <details>`.

### Enumerations

| Field | Allowed Values |
|---|---|
| `status` | `pending`, `in_progress`, `completed` |
| `priority` | `low`, `medium`, `high` |

---

## 🗂️ Data Models

### 👤 User Object

| Field | Type | Notes |
|---|---|---|
| `id` | number | |
| `fullName` | string | Max 100 characters |
| `email` | string | Stored lowercase, unique, max 255 characters |
| `createdAt` | string | ISO 8601 timestamp |

The password hash and reset token are never returned.

### 📝 Task Object

| Field | Type | Notes |
|---|---|---|
| `id` | number | |
| `title` | string | Required, max 150 characters |
| `description` | string | Defaults to an empty string |
| `priority` | string | `low`, `medium`, or `high` |
| `status` | string | `pending`, `in_progress`, or `completed` |
| `dueDate` | string \| null | `YYYY-MM-DD`, or `null` when not set |
| `createdAt` | string | ISO 8601 timestamp |
| `updatedAt` | string | ISO 8601 timestamp |

`userId` is never exposed to the client.

### 🗄️ Database Tables

**`users`**

| Column | Type | Notes |
|---|---|---|
| `id` | serial | Primary key |
| `full_name` | varchar(100) | |
| `email` | varchar(255) | Unique |
| `password_hash` | text | Excluded from queries by default |
| `created_at` | timestamptz | |
| `reset_token_hash` | varchar(64) | Nullable, SHA-256 of the reset token, excluded by default |
| `reset_token_expires` | timestamptz | Nullable, excluded by default |

**`tasks`**

| Column | Type | Notes |
|---|---|---|
| `id` | serial | Primary key |
| `user_id` | integer | Foreign key to `users`, `ON DELETE CASCADE` |
| `title` | varchar(150) | |
| `description` | text | Default `''` |
| `priority` | varchar(10) | Default `medium`, check constraint on allowed values |
| `status` | varchar(12) | Default `pending`, check constraint on allowed values |
| `due_date` | date | Nullable |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

Index: `idx_tasks_user` on `(user_id, status)`.

---

## 💚 Health Endpoint

### `GET /api/health`

No authentication required.

**✅ 200 OK**

```json
{ "ok": true }
```

---

## 🔐 Auth Endpoints

### `POST /api/auth/register`

Creates a user and returns a token, so the client is logged in immediately.

**Request Body**

| Field | Type | Rules |
|---|---|---|
| `fullName` | string | Required, not blank (trimmed) |
| `email` | string | Valid email format; trimmed and lowercased |
| `password` | string | At least 8 characters |
| `confirmPassword` | string | Must match `password` |

```json
{
  "fullName": "John Doe",
  "email": "user@example.com",
  "password": "yourpassword",
  "confirmPassword": "yourpassword"
}
```

**✅ 201 Created**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "fullName": "John Doe",
    "email": "user@example.com",
    "createdAt": "2026-12-07T08:30:00.000Z"
  }
}
```

**❌ 400 Bad Request** (one entry per failing field)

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

**❌ 409 Conflict**

```json
{ "message": "This email is already registered", "errors": { "email": "Already registered" } }
```

---

### `POST /api/auth/login`

**Request Body**

```json
{ "email": "user@example.com", "password": "yourpassword" }
```

The email is trimmed and lowercased before lookup.

| Status | Response |
|---|---|
| ✅ `200` | `{ token, user }` (same shape as register) |
| ❌ `400` | `{ "message": "Enter your email and password" }` |
| ❌ `401` | `{ "message": "Email or password is incorrect" }` (same for unknown email and wrong password) |
| ❌ `429` | Locked after 5 failed attempts (see [Rate Limiting](#-rate-limiting)) |

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"yourpassword"}'
```

---

## 👤 Account Endpoints

All account endpoints require a token.

### `GET /api/auth/me`

Returns the logged-in user.

**✅ 200 OK**

```json
{
  "user": {
    "id": 1,
    "fullName": "John Doe",
    "email": "user@example.com",
    "createdAt": "2026-12-07T08:30:00.000Z"
  }
}
```

**❌ 404** — `{ "message": "User not found" }` if the account no longer exists.

---

### `PUT /api/auth/me`

Updates the user's name and email. Both fields are required.

**Request Body**

| Field | Type | Rules |
|---|---|---|
| `fullName` | string | Required, not blank, max 100 characters |
| `email` | string | Valid email format; trimmed and lowercased |

```json
{ "fullName": "John Doe", "email": "new@example.com" }
```

| Status | Response |
|---|---|
| ✅ `200` | `{ "user": { ...updated user } }` |
| ❌ `400` | Validation errors: `Full name is required`, `Keep your name under 100 characters`, `Enter a valid email address` |
| ❌ `404` | `{ "message": "User not found" }` |
| ❌ `409` | `{ "message": "This email is already registered", "errors": { "email": "Already registered" } }` |

---

### `PUT /api/auth/me/password`

Changes the password after checking the current one.

**Request Body**

| Field | Type | Rules |
|---|---|---|
| `currentPassword` | string | Required |
| `newPassword` | string | At least 8 characters, must differ from the current password |
| `confirmPassword` | string | Must match `newPassword` |

```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

| Status | Response |
|---|---|
| ✅ `200` | `{ "message": "Password updated" }` |
| ❌ `400` | Validation errors: `Enter your current password`, `Use at least 8 characters`, `Choose a different password`, `Passwords do not match` |
| ❌ `400` | `{ "message": "Current password is incorrect", "errors": { "currentPassword": "Current password is incorrect" } }` |
| ❌ `429` | Locked after 5 wrong current passwords |

> A wrong current password returns `400`, not `401`, so the frontend does not treat it as an expired session.

---

### `DELETE /api/auth/me`

Permanently deletes the account. All of the user's tasks are removed too (`ON DELETE CASCADE`).

**Request Body**

```json
{ "password": "yourpassword" }
```

| Status | Response |
|---|---|
| ✅ `200` | `{ "message": "Account deleted" }` |
| ❌ `400` | `{ "message": "Password is incorrect", "errors": { "password": "Password is incorrect" } }` |
| ❌ `429` | Locked after 5 wrong passwords |

```bash
curl -X DELETE http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"password":"yourpassword"}'
```

> This endpoint reads a JSON body on a `DELETE` request. Make sure your HTTP client sends it (in Axios, use `api.delete('/auth/me', { data: { password } })`).

---

## 🔑 Password Reset Endpoints

### `POST /api/auth/forgot-password`

Sends a one-time reset link to the email if an account exists.

**Request Body**

```json
{ "email": "user@example.com" }
```

| Status | Response |
|---|---|
| ✅ `200` | `{ "message": "If an account exists for that email, a reset link has been sent." }` |
| ❌ `400` | `{ "message": "Enter a valid email address", "errors": { "email": "Enter a valid email address" } }` |
| ❌ `429` | More than 5 requests from the same IP (see [Rate Limiting](#-rate-limiting)) |

How it works:

- The response is the same whether or not the account exists, so the endpoint cannot be used to discover registered emails.
- The email is sent in the background, so the response time does not reveal it either.
- The link has the form `<CLIENT_ORIGIN>/reset-password?token=<token>` and is valid for **30 minutes**.
- Only a SHA-256 hash of the token is stored in the database.
- Requesting a new link replaces the previous one.
- If `SMTP_HOST` is not set, the link is printed to the server console instead (useful for local development).

---

### `POST /api/auth/reset-password`

Sets a new password using the token from the email link.

**Request Body**

| Field | Type | Rules |
|---|---|---|
| `token` | string | The token from the reset link |
| `newPassword` | string | At least 8 characters |
| `confirmPassword` | string | Must match `newPassword` |

```json
{
  "token": "3f9a...c21e",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

| Status | Response |
|---|---|
| ✅ `200` | `{ "message": "Password reset. You can log in with your new password." }` |
| ❌ `400` | Validation errors: `Use at least 8 characters`, `Passwords do not match` |
| ❌ `400` | `{ "message": "This reset link is invalid or has expired. Request a new one." }` |
| ❌ `429` | Locked after 5 invalid tokens from the same IP |

The token is cleared in the same update as the password, so each link works **only once**.

---

## 📝 Task Endpoints

All task endpoints require a token and work only on the caller's own tasks. Requesting another user's task returns `404`, the same as a task that does not exist.

### Task Input Fields (POST and PUT)

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | string | ✅ | Not blank after trimming, max 150 characters |
| `description` | string | ❌ | Trimmed; defaults to `""` |
| `priority` | string | ✅ | `low`, `medium`, or `high` |
| `status` | string | ✅ | `pending`, `in_progress`, or `completed` |
| `dueDate` | string | ❌ | Parseable date, use `YYYY-MM-DD`. Empty or missing is stored as `null` |

Validation errors: `Title is required`, `Keep the title under 150 characters`, `Choose a priority`, `Choose a status`, `Enter a valid date`.

---

### `GET /api/tasks`

Lists the caller's tasks. All query parameters are optional and can be combined.

**🔍 Search & Filters**

| Parameter | Values | Behavior |
|---|---|---|
| `q` | any text | Case-insensitive partial match on the title |
| `status` | `pending`, `in_progress`, `completed` | Exact match; invalid values are ignored |
| `priority` | `low`, `medium`, `high` | Exact match; invalid values are ignored |
| `due` | `overdue` | Due date before today and not completed |
| | `today` | Due date is today |
| | `week` | Due date from today through the next 7 days |
| `open` | `1` | Exclude completed tasks |
| `hasDue` | `1` | Only tasks that have a due date |

**↕️ Sorting**

| `sort` | Order |
|---|---|
| `newest` (default) | Created date, newest first |
| `oldest` | Created date, oldest first |
| `due` | Due date ascending, tasks without a due date last, then newest |
| `priority` | High → medium → low, then newest |

Unknown `due` or `sort` values are ignored. Ties are always broken by `id` (newest first), so paging is stable.

**📄 Pagination**

| Parameter | Default | Rules |
|---|---|---|
| `page` | `1` | Values below 1 become 1; values past the last page return the last page |
| `limit` | `10` | Between 1 and 100 |

**✅ 200 OK**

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
  ],
  "total": 14,
  "page": 1,
  "pages": 2,
  "limit": 10
}
```

| Field | Meaning |
|---|---|
| `total` | Number of tasks matching the filters (all pages) |
| `page` | The page returned |
| `pages` | Total number of pages (at least 1) |
| `limit` | Page size used |

```bash
curl "http://localhost:5000/api/tasks?status=pending&priority=high&sort=due&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `GET /api/tasks/stats`

Returns counts across all of the caller's tasks, used by the dashboard. `overdue` counts tasks past their due date that are not completed.

**✅ 200 OK**

```json
{ "total": 14, "pending": 5, "inProgress": 4, "completed": 5, "overdue": 2 }
```

---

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

| Status | Response |
|---|---|
| ✅ `201` | `{ "task": { ...task object } }` |
| ❌ `400` | Validation errors |

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Write API docs","priority":"high","status":"pending","dueDate":"2026-12-10"}'
```

---

### `GET /api/tasks/:id`

| Status | Response |
|---|---|
| ✅ `200` | `{ "task": { ...task object } }` |
| ❌ `400` | `{ "message": "Invalid task id" }` if `:id` is not an integer |
| ❌ `404` | `{ "message": "Task not found" }` |

---

### `PUT /api/tasks/:id`

**Full update.** Send all required fields (`title`, `priority`, `status`) every time; partial updates are not supported. Omitting `description` resets it to an empty string, and omitting `dueDate` clears it.

| Status | Response |
|---|---|
| ✅ `200` | `{ "task": { ...updated task object } }` |
| ❌ `400` | Invalid id or validation errors |
| ❌ `404` | `{ "message": "Task not found" }` |

```bash
curl -X PUT http://localhost:5000/api/tasks/12 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Write API docs","priority":"high","status":"completed","dueDate":"2026-12-10"}'
```

---

### `DELETE /api/tasks/:id`

| Status | Response |
|---|---|
| ✅ `200` | `{ "message": "Task deleted" }` |
| ❌ `400` | `{ "message": "Invalid task id" }` |
| ❌ `404` | `{ "message": "Task not found" }` |

---

## 🛡️ Rate Limiting

Sensitive endpoints lock for **15 minutes** after **5 failed attempts**.

| Endpoint | Counted per | What counts |
|---|---|---|
| `POST /api/auth/login` | IP + email | Wrong email or password |
| `PUT /api/auth/me/password` | IP + user | Wrong current password |
| `DELETE /api/auth/me` | IP + user (shared with change password) | Wrong password |
| `POST /api/auth/forgot-password` | IP | **Every** request, to stop inbox spam |
| `POST /api/auth/reset-password` | IP | Invalid or expired token |

A successful attempt clears the counter. While locked, the endpoint returns:

```json
// 429 Too Many Requests  (header: Retry-After: <seconds>)
{
  "message": "Too many failed attempts. Try again in 15 minute(s).",
  "retryAfterSeconds": 900
}
```

The server uses `trust proxy`, so the client IP is read from `X-Forwarded-For` when running behind a proxy such as Render or Vercel.

---

## ⚙️ Configuration

Create `backend/.env` from `backend/.env.example`. The server exits at startup if `DATABASE_URL` or `JWT_SECRET` is missing.

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | ✅ | | PostgreSQL connection string (Neon works). `channel_binding` is removed automatically |
| `JWT_SECRET` | ✅ | | Long random string used to sign tokens |
| `PORT` | ❌ | `5000` | API port |
| `CLIENT_ORIGIN` | ❌ | `http://localhost:5173` | Allowed CORS origin and base URL for reset links |
| `DB_SYNC` | ❌ | `true` | Auto-create/update tables on startup. Set `false` in production once you use migrations |
| `DB_SSL` | ❌ | `true` | Set `false` only for a local Postgres without SSL |
| `DB_LOG` | ❌ | `off` | Set `true` to log SQL while debugging (logs can include bound parameters) |
| `NODE_ENV` | ❌ | | `production` hides internal error details in `500` responses |
| `SMTP_HOST` | ❌ | | SMTP server. If empty, reset links are printed to the console |
| `SMTP_PORT` | ❌ | `587` | Port `465` uses SSL, other ports use STARTTLS |
| `SMTP_USER` | ❌ | | SMTP username |
| `SMTP_PASS` | ❌ | | SMTP password (a Gmail App Password for Gmail) |
| `MAIL_FROM` | ❌ | `SMTP_USER` | Sender shown on reset emails |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 📜 npm Scripts (in `backend/`)

| Script | Command | Purpose |
|---|---|---|
| `npm start` | `node src/server.js` | Run the API |
| `npm run dev` | `node --watch src/server.js` | Run with auto-restart |
| `npm run db:init` | `node src/initDb.js` | Create the tables and exit |

---

## ⚠️ Notes & Limitations

- **Register length checks** — `fullName` (100) and `email` (255) lengths are enforced by the database but not validated on register, so an over-long value returns `500` instead of `400`. `PUT /api/auth/me` validates the name length but not the email length.
- **Large task ids** — Ids larger than the database integer range pass the id check and may return `500`.
- **No refresh tokens** — Users log in again after 7 days.
- **Tokens are not revocable** — Existing tokens stay valid after a password change or reset until they expire.
- **In-memory rate limiting** — Lock counters reset when the server restarts and are not shared between multiple server instances.
- **Register is not rate-limited.**

---

## 👨‍💻 Author

**Ridwan Bin Ahsan**

*Software Engineer*

- **GitHub:** [Ridwan2024-P](https://github.com/Ridwan2024-P)
- **LinkedIn:** [Md. Ridwan Bin Ahsan](https://www.linkedin.com/in/md-ridwan-bin-ahsan-693a17285/)