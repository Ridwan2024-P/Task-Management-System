# 🎨 Taskflow — Frontend

## 📌 Description

The client application for the **Taskflow Task Management System**, built with **React 19, Vite, React Router, and Axios**.

It provides authentication pages, a progress dashboard, a full task manager with search, filters, sorting, and pagination, and an account settings panel. It talks to the Taskflow REST API using JWT authentication.

> 🔗 Backend setup and API details: [Main README](../README.md) · [API documentation](../backend/Task%20Management%20System%20Backend%20Api%20Documentation.md)

---

## ✨ Features

- 🔐 **Authentication** — Log in and register, with field-level validation.
- 🔑 **Forgot & Reset Password** — Request a reset link by email and choose a new password.
- 📊 **Dashboard** — Time-based greeting, completion ring, task counts, overdue alert, and a paginated "Due soon" list.
- 📝 **Task Management** — Create, view, edit, and delete tasks in modals.
- ✅ **Quick Status Update** — Tick a task to complete it, or change its status from the list.
- 🔍 **Search** — Search by title with a 300 ms debounce.
- 🎛️ **Filters** — Filter by status, priority, and due date (overdue, today, next 7 days).
- ↕️ **Sorting** — Newest, oldest, due date, or priority.
- 📄 **Pagination** — Server-side pagination, 10 tasks per page.
- 🚨 **Overdue Highlighting** — Late tasks are marked in the list.
- 👤 **Account Settings** — Profile, Password, and Account tabs in one modal.
- 🗑️ **Account Deletion** — Delete the account after confirming with the password.
- 👁️ **Password Visibility Toggle** — Show or hide passwords in forms.
- ⏳ **Skeleton Loaders** — Placeholders while data loads.
- 🔔 **Toast Notifications** — Success and error feedback after actions.
- ⚠️ **Confirmation Dialog** — Confirm before deleting a task.
- 🚪 **Auto Logout** — Expired sessions are signed out and sent to the login page.
- ⌨️ **Keyboard Friendly** — `Esc` closes modals and the mobile menu.
- 📱 **Responsive Design** — Sidebar on desktop, drawer menu on smaller screens.

---

## 🛠️ Technologies Used

- **React 19** — UI library
- **Vite** — Development server and build tool
- **React Router 7** — Client-side routing
- **Axios** — HTTP requests with interceptors
- **Context API** — Auth and toast state
- **CSS3** — Custom responsive styling (no UI framework)
- **Oxlint** — Linting

---

## 🗺️ Routes

| Path | Page | Access |
|---|---|---|
| `/login` | Log in | Guests only |
| `/register` | Create account | Guests only |
| `/forgot-password` | Request a reset link | Public |
| `/reset-password?token=...` | Choose a new password | Public (opened from the email link) |
| `/` | Dashboard | 🔒 Logged in |
| `/tasks` | My tasks | 🔒 Logged in |
| `/tasks?new=1` | My tasks with the "New task" form open | 🔒 Logged in |
| `*` | Redirects to `/` | — |

- Logged-out users who open a protected page are redirected to `/login`.
- Logged-in users who open `/login` or `/register` are redirected to `/`.

---

## 🔐 How Authentication Works

1. On login or register, the API returns a JWT, which is saved in `localStorage` as `token`.
2. An Axios request interceptor adds `Authorization: Bearer <token>` to every request.
3. On page load, `AuthProvider` calls `GET /api/auth/me` to restore the user.
4. If any request returns `401` (except the login request), the token is removed and the user is sent to `/login`.
5. Logging out removes the token from `localStorage`.

---

## 🔌 API Usage

| Screen | Endpoints |
|---|---|
| Login / Register | `POST /api/auth/login`, `POST /api/auth/register` |
| Forgot Password | `POST /api/auth/forgot-password` |
| Reset Password | `POST /api/auth/reset-password` |
| App start | `GET /api/auth/me` |
| Dashboard | `GET /api/tasks/stats`, `GET /api/tasks?sort=due&open=1&hasDue=1` |
| My Tasks | `GET /api/tasks`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id` |
| Account Settings | `PUT /api/auth/me`, `PUT /api/auth/me/password`, `DELETE /api/auth/me` |

---

## 🚀 Getting Started

### Prerequisites

- Node.js (a current LTS version)
- npm
- The Taskflow backend running on `http://localhost:5000` (see the [main README](../README.md))

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start the Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

In development, Vite proxies every `/api` request to `http://localhost:5000` (see `vite.config.js`), so no `.env` file is needed.

### 3. Build for Production

Create `frontend/.env` from `.env.example` and set your deployed API URL:

```env
VITE_API_URL=https://your-api.example.com
```

Then build:

```bash
npm run build
```

The production files are created in `dist/`. Preview the build locally with:

```bash
npm run preview
```

> Set `CLIENT_ORIGIN` on the backend to your deployed frontend URL, or the browser will block requests because of CORS.

---

## ⚙️ Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Production only | Base URL of the backend, without `/api` (for example `https://your-api.example.com`). Leave empty in development |

Vite reads this value at **build time**, so rebuild after changing it.

---

## 📜 npm Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

---

## ☁️ Deployment (Vercel)

`vercel.json` rewrites every route to `index.html`, so routes like `/tasks` and `/reset-password` work when opened directly or refreshed.

1. Import the repository in Vercel and set the **Root Directory** to `frontend`.
2. Add the `VITE_API_URL` environment variable.
3. Deploy.

---

## 📁 Project Structure

```text
frontend/
├── public/
│   ├── favicon.webp
│   └── icons.svg
├── src/
│   ├── pages/
│   │   ├── Auth.jsx             # Log in and register
│   │   ├── Dashboard.jsx        # Stats, progress ring, due soon
│   │   ├── ForgetPassword.jsx   # Request a reset link
│   │   ├── ResetPassword.jsx    # Choose a new password
│   │   └── Tasks.jsx            # Task list, filters, modals
│   ├── App.jsx                  # Routes, protected layout, sidebar and drawer
│   ├── AuthLayout.jsx           # Shared layout for auth pages
│   ├── ProfileModal.jsx         # Profile, password, and account tabs
│   ├── api.js                   # Axios instance and interceptors
│   ├── components.jsx           # Modal, TaskForm, Pagination, PasswordInput, helpers
│   ├── context.jsx              # AuthProvider and ToastProvider
│   ├── index.css                # All styles
│   └── main.jsx                 # App entry point
├── .env.example
├── index.html
├── vercel.json
└── vite.config.js
```

---

## 🧠 Concepts Used

- Component-Based Architecture
- React Hooks (`useState`, `useEffect`, `useCallback`, `useRef`)
- Context API for Global State
- Protected and Guest-Only Routes
- Axios Interceptors for Auth Headers and Session Expiry
- Debounced Search
- Server-Side Pagination, Filtering, and Sorting
- Client- and Server-Side Form Validation
- Skeleton Loading States
- Accessible Modals and Navigation (ARIA labels, keyboard support)
- Responsive Layout with CSS

---

## 👨‍💻 Author

**Ridwan Bin Ahsan**

*Software Engineer*

- **GitHub:** [Ridwan2024-P](https://github.com/Ridwan2024-P)
- **LinkedIn:** [Md. Ridwan Bin Ahsan](https://www.linkedin.com/in/md-ridwan-bin-ahsan-693a17285/)
