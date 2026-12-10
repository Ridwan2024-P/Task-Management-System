# ⚙️ Taskflow — Backend

## 📌 Description

The REST API for the **Taskflow Task Management System**, built with **Node.js, Express, TypeORM, and PostgreSQL**.

It handles user accounts, JWT authentication, password reset by email, and user-specific task management with search, filters, sorting, pagination, and dashboard statistics.

> 🔗 Full request and response details: [API documentation](Task%20Management%20System%20Backend%20Api%20Documentation.md) · [Main README](../README.md)

---

## ✨ Features

- 🔐 **JWT Authentication** — Register and log in with Bearer tokens valid for 7 days.
- 🔑 **Password Security** — bcrypt hashing (12 rounds) and password change with current-password check.
- 📧 **Password Reset by Email** — One-time, hashed reset tokens valid for 30 minutes, sent with Nodemailer.
- 🛡️ **Brute-Force Protection** — 15-minute lock after 5 failed login, password, or reset attempts.
- 🕵️ **No Account Enumeration** — Login and forgot-password responses don't reveal whether an email is registered.
- 👤 **Account Management** — Update profile, change password, or delete the account (tasks are removed too).
- 🔒 **Data Isolation** — Every task query is scoped to the logged-in user.
- 📝 **Task CRUD** — Create, read, update, and delete tasks.
- 🔍 **Search & Filters** — By title, status, priority, and due date.
- ↕️ **Sorting** — Newest, oldest, due date, or priority.
- 📄 **Pagination** — Page-based results with totals.
- 📊 **Statistics** — Task counts for the dashboard, including overdue tasks.
- ✅ **Validation** — Field-level error messages for every form.
- 🧯 **Safe Errors** — Internal error details are hidden in production.

---

## 🛠️ Technologies Used

- **Node.js** — JavaScript runtime
- **Express 4** — Web framework
- **PostgreSQL** — Database
- **TypeORM** — Object-relational mapping (EntitySchema)
- **pg** — PostgreSQL driver
- **jsonwebtoken** — JWT signing and verification
- **bcryptjs** — Password hashing
- **Nodemailer** — Password reset emails
- **cors** — Cross-origin requests from the frontend
- **dotenv** — Environment variables

---

## 🔌 API Endpoints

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

Protected endpoints need the header `Authorization: Bearer <token>`.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (a current LTS version)
- npm
- PostgreSQL database (local, or hosted such as [Neon](https://neon.tech))

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Update `backend/.env`:

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
JWT_SECRET=replace-with-a-long-random-string
CLIENT_ORIGIN=http://localhost:5173
DB_SYNC=true
DB_SSL=true

# Email Configuration (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=example@gmail.com
SMTP_PASS=your_gmail_app_password
MAIL_FROM=Task Management System <example@gmail.com>
```

Generate a strong `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

For a local database without SSL, set `DB_SSL=false` and remove `?sslmode=require`.

### 3. Start the Server

```bash
npm run dev
```

The API runs at http://localhost:5000. Check it with:

```bash
curl http://localhost:5000/api/health
# {"ok":true}
```

Tables are created automatically on startup while `DB_SYNC=true`.

---

## ⚙️ Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | ✅ | | PostgreSQL connection string. `channel_binding` is removed automatically |
| `JWT_SECRET` | ✅ | | Long random string used to sign tokens |
| `PORT` | ❌ | `5000` | API port |
| `CLIENT_ORIGIN` | ❌ | `http://localhost:5173` | Allowed CORS origin and base URL for reset links |
| `DB_SYNC` | ❌ | `true` | Auto-create/update tables on startup |
| `DB_SSL` | ❌ | `true` | Set `false` only for a local Postgres without SSL |
| `DB_LOG` | ❌ | `off` | Set `true` to log SQL queries while debugging |
| `NODE_ENV` | ❌ | | `production` hides internal error details in `500` responses |
| `SMTP_HOST` | ❌ | | SMTP server. If empty, reset links are printed to the console |
| `SMTP_PORT` | ❌ | `587` | Port `465` uses SSL, other ports use STARTTLS |
| `SMTP_USER` | ❌ | | SMTP username |
| `SMTP_PASS` | ❌ | | SMTP password |
| `MAIL_FROM` | ❌ | `SMTP_USER` | Sender shown on reset emails |

The server stops at startup if `DATABASE_URL` or `JWT_SECRET` is missing.

> ⚠️ Never commit `backend/.env`. Only `.env.example` belongs in the repository.

---

## 📧 Email Setup

Password reset emails are optional in development.

- **Without SMTP** — Leave `SMTP_HOST` empty. The reset link is printed to the server console, so you can copy it into the browser.
- **With Gmail** — Turn on 2-Step Verification, create an [App Password](https://support.google.com/accounts/answer/185833), and use it as `SMTP_PASS`. Your normal Gmail password will not work.

Reset links point to `<CLIENT_ORIGIN>/reset-password?token=...`, so `CLIENT_ORIGIN` must be your frontend URL.

---

## 📜 npm Scripts

| Script | Command | Purpose |
|---|---|---|
| `npm start` | `node src/server.js` | Run the API |
| `npm run dev` | `node --watch src/server.js` | Run with auto-restart on file changes |
| `npm run db:init` | `node src/initDb.js` | Create or update the tables and exit (requires `DB_SYNC` not set to `false`) |

---

## 🗄️ Database Schema

**`users`**

| Column | Type | Notes |
|---|---|---|
| `id` | serial | Primary key |
| `full_name` | varchar(100) | |
| `email` | varchar(255) | Unique, stored lowercase |
| `password_hash` | text | bcrypt hash, never returned |
| `created_at` | timestamptz | |
| `reset_token_hash` | varchar(64) | SHA-256 of the reset token, nullable |
| `reset_token_expires` | timestamptz | Nullable |

**`tasks`**

| Column | Type | Notes |
|---|---|---|
| `id` | serial | Primary key |
| `user_id` | integer | Foreign key to `users`, `ON DELETE CASCADE` |
| `title` | varchar(150) | |
| `description` | text | Default `''` |
| `priority` | varchar(10) | `low` / `medium` / `high`, default `medium` |
| `status` | varchar(12) | `pending` / `in_progress` / `completed`, default `pending` |
| `due_date` | date | Nullable |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

An index on `(user_id, status)` speeds up each user's task queries, and check constraints enforce the allowed priority and status values.

---

## 🛡️ Security

- Passwords are hashed with **bcrypt** (12 rounds) and never returned by the API.
- Reset tokens are random 32-byte values. Only their **SHA-256 hash** is stored, they expire after **30 minutes**, and each one works **once**.
- Failed login, password-change, account-deletion, and reset attempts are **locked for 15 minutes after 5 failures**, with a `429` response and a `Retry-After` header.
- Forgot-password requests are limited per IP to prevent inbox spam.
- Login and forgot-password give the **same response** for unknown emails, so registered emails can't be discovered.
- Every task query filters by the logged-in user's id. Another user's task returns `404`.
- **CORS** only allows the origin in `CLIENT_ORIGIN`.
- `trust proxy` is enabled so client IPs are read correctly behind hosting proxies.

---

## ☁️ Deployment

The backend runs on any Node.js host (Render, Railway, Fly.io, a VPS, and so on).

1. Set the **root directory** to `backend`.
2. Use `npm install` as the build command and `npm start` as the start command.
3. Add all required environment variables on the host.
4. Set `CLIENT_ORIGIN` to your deployed frontend URL.
5. Set `NODE_ENV=production`.
6. Once your schema is stable, consider `DB_SYNC=false` and using migrations.

---

## 📁 Project Structure

```text
backend/
├── src/
│   ├── entities/
│   │   ├── Task.js          # Task table, relations, index, and checks
│   │   └── User.js          # User table and reset-token columns
│   ├── routes/
│   │   ├── auth.js          # Register, login, account, password, and reset routes
│   │   └── tasks.js         # Task CRUD, search, filters, pagination, and stats
│   ├── auth.js              # JWT signing and requireAuth middleware
│   ├── data-source.js       # TypeORM PostgreSQL connection
│   ├── initDb.js            # Create tables and exit
│   ├── mailer.js            # Nodemailer reset email
│   └── server.js            # Express app, routes, and error handler
├── .env.example
├── package.json
└── Task Management System Backend Api Documentation.md
```

---

## ⚠️ Known Limitations

- No refresh tokens. Users log in again after 7 days.
- Tokens are not revocable and stay valid after a password change or reset until they expire.
- Rate-limit counters are stored in memory, so they reset on restart and aren't shared between multiple instances.
- The register endpoint is not rate-limited.

---

## 🧠 Concepts Used

- REST API Design
- Express Routers and Middleware
- JWT Authentication
- Password Hashing and Secure Reset Tokens
- Rate Limiting and Account Lockout
- TypeORM Entities, Relations, and Query Builder
- Database Indexing and Check Constraints
- Server-Side Pagination, Filtering, and Sorting
- Input Validation and Centralized Error Handling
- Environment-Based Configuration

---

## 👨‍💻 Author

**Ridwan Bin Ahsan**

*Software Engineer*

- **GitHub:** [Ridwan2024-P](https://github.com/Ridwan2024-P)
- **LinkedIn:** [Md. Ridwan Bin Ahsan](https://www.linkedin.com/in/md-ridwan-bin-ahsan-693a17285/)
